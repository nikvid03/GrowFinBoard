import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { getQuote, searchStocks, StockQuote } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { Plus, X, Search, Star, TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export function WatchlistWidget() {
  const { watchlist, addToWatchlist, removeFromWatchlist } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  const { data: searchResults, isLoading: isSearching } = useQuery({
    queryKey: ['search', searchQuery],
    queryFn: () => searchStocks(searchQuery),
    enabled: searchQuery.length >= 2,
    staleTime: 30000,
  });

  const { data: watchlistQuotes, isLoading } = useQuery({
    queryKey: ['watchlist-quotes', watchlist.map(w => w.symbol).join(',')],
    queryFn: async () => {
      const quotes = await Promise.allSettled(
        watchlist.map(w => getQuote(w.symbol))
      );
      return quotes
        .filter((r): r is PromiseFulfilledResult<StockQuote> => r.status === 'fulfilled')
        .map(r => r.value);
    },
    enabled: watchlist.length > 0,
    refetchInterval: 30000,
  });

  const handleAddStock = (symbol: string, name: string) => {
    addToWatchlist(symbol, name);
    setSearchQuery('');
    setIsAddDialogOpen(false);
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-3">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-yellow-500" />
          <span className="text-sm font-medium">{watchlist.length} stocks</span>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="h-8" data-testid="button-add-stock">
              <Plus className="h-3 w-3 mr-1" />
              Add
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add to Watchlist</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search stocks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-stock"
                />
              </div>
              <div className="max-h-[300px] overflow-auto space-y-2">
                {isSearching && (
                  <div className="space-y-2">
                    {[1, 2, 3].map(i => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                )}
                {searchResults?.map((stock) => (
                  <button
                    key={stock.symbol}
                    onClick={() => handleAddStock(stock.symbol, stock.name)}
                    className="w-full p-3 rounded-lg bg-muted/50 hover:bg-muted flex items-center justify-between transition-colors"
                    data-testid={`button-add-${stock.symbol}`}
                  >
                    <div className="text-left">
                      <div className="font-bold">{stock.symbol}</div>
                      <div className="text-xs text-muted-foreground">{stock.name}</div>
                    </div>
                    <Plus className="h-4 w-4" />
                  </button>
                ))}
                {searchQuery.length >= 2 && !isSearching && searchResults?.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">No stocks found</p>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar p-2 space-y-2">
        {watchlist.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Star className="h-8 w-8 mb-2 opacity-50" />
            <p className="text-sm">Your watchlist is empty</p>
            <p className="text-xs">Add stocks to track them here</p>
          </div>
        ) : (
          watchlistQuotes?.map((quote) => {
            const isPositive = quote.change >= 0;
            return (
              <div
                key={quote.symbol}
                className="p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors group"
                data-testid={`watchlist-item-${quote.symbol}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{quote.symbol}</span>
                      <span className="text-xs text-muted-foreground truncate max-w-[100px]">
                        {quote.name}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="font-mono font-bold">${quote.price.toFixed(2)}</div>
                      <div className={cn(
                        "flex items-center justify-end text-xs font-medium",
                        isPositive ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {isPositive ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                        {isPositive ? '+' : ''}{quote.changePercent}%
                      </div>
                    </div>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => removeFromWatchlist(quote.symbol)}
                      data-testid={`button-remove-${quote.symbol}`}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
