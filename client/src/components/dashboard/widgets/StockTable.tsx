import { useEffect, useState } from 'react';
import { getMarketMovers, StockQuote } from '@/lib/mockApi';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StockTable() {
  const [stocks, setStocks] = useState<StockQuote[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getMarketMovers().then(setStocks);
  }, []);

  const filtered = stocks.filter(s => 
    s.symbol.toLowerCase().includes(search.toLowerCase()) || 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border/50">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search market..." 
            className="pl-9 bg-muted/30 border-border/50 focus-visible:ring-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="flex-1 overflow-auto custom-scrollbar p-0">
        <Table>
          <TableHeader className="sticky top-0 bg-card/95 backdrop-blur-sm z-10 shadow-sm">
            <TableRow className="hover:bg-transparent border-border/50">
              <TableHead className="w-[100px]">Symbol</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Change</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((stock) => (
              <TableRow key={stock.symbol} className="hover:bg-muted/30 border-border/50">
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
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
