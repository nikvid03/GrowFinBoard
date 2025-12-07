import { useEffect, useState } from 'react';
import { getMarketMovers, StockQuote } from '@/lib/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, ArrowUpRight, ArrowDownRight, ChevronLeft, ChevronRight, ArrowUpDown, Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/useStore';
import { useQuery } from '@tanstack/react-query';

type SortField = 'symbol' | 'price' | 'change';
type SortOrder = 'asc' | 'desc';

export function StockTable() {
  const { addToWatchlist, isInWatchlist } = useStore();
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>('change');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterType, setFilterType] = useState<'all' | 'gainers' | 'losers'>('all');
  const itemsPerPage = 5;

  const { data: stocks = [], isLoading } = useQuery({
    queryKey: ['market-movers-table'],
    queryFn: getMarketMovers,
    refetchInterval: 60000,
  });

  const filtered = stocks
    .filter(s => 
      s.symbol.toLowerCase().includes(search.toLowerCase()) || 
      s.name.toLowerCase().includes(search.toLowerCase())
    )
    .filter(s => {
      if (filterType === 'gainers') return s.change > 0;
      if (filterType === 'losers') return s.change < 0;
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case 'symbol':
          comparison = a.symbol.localeCompare(b.symbol);
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'change':
          comparison = a.changePercent - b.changePercent;
          break;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedStocks = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, filterType]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const SortableHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <button 
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 hover:text-foreground transition-colors"
      data-testid={`sort-${field}`}
    >
      {children}
      <ArrowUpDown className={cn(
        "h-3 w-3",
        sortField === field ? "text-primary" : "text-muted-foreground/50"
      )} />
    </button>
  );

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border/50 space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search market..." 
              className="pl-9 bg-muted/30 border-border/50 focus-visible:ring-1"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              data-testid="input-search-table"
            />
          </div>
          <Select value={filterType} onValueChange={(v) => setFilterType(v as typeof filterType)}>
            <SelectTrigger className="w-[120px]" data-testid="select-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="gainers">Gainers</SelectItem>
              <SelectItem value="losers">Losers</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto custom-scrollbar p-0">
        <Table>
          <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm z-10 shadow-sm">
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="w-[140px]">
                <SortableHeader field="symbol">Symbol</SortableHeader>
              </TableHead>
              <TableHead>
                <SortableHeader field="price">Price</SortableHeader>
              </TableHead>
              <TableHead className="text-right">
                <SortableHeader field="change">Change</SortableHeader>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  Loading...
                </TableCell>
              </TableRow>
            ) : paginatedStocks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                  No stocks found
                </TableCell>
              </TableRow>
            ) : (
              paginatedStocks.map((stock) => {
                const inWatchlist = isInWatchlist(stock.symbol);
                return (
                  <TableRow key={stock.symbol} className="hover:bg-muted/30 border-border/50 group" data-testid={`row-stock-${stock.symbol}`}>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span className="font-bold">{stock.symbol}</span>
                        <span className="text-xs text-muted-foreground truncate max-w-[120px]">{stock.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono">${stock.price.toFixed(2)}</TableCell>
                    <TableCell className="text-right">
                      <div className={cn(
                        "flex items-center justify-end font-medium",
                        stock.change >= 0 ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {stock.change >= 0 ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
                        {Math.abs(stock.changePercent)}%
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        size="icon"
                        variant="ghost"
                        className={cn(
                          "h-6 w-6 transition-opacity",
                          inWatchlist ? "opacity-100 text-yellow-500" : "opacity-0 group-hover:opacity-100"
                        )}
                        onClick={() => !inWatchlist && addToWatchlist(stock.symbol, stock.name)}
                        disabled={inWatchlist}
                        data-testid={`button-add-watchlist-${stock.symbol}`}
                      >
                        <Star className={cn("h-3 w-3", inWatchlist && "fill-current")} />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="p-3 border-t border-border/50 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Showing {((currentPage - 1) * itemsPerPage) + 1}-{Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              data-testid="button-prev-page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs font-medium px-2">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              data-testid="button-next-page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
