import { useQuery } from '@tanstack/react-query';
import { getMarketMovers, StockQuote } from '@/lib/api';
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';

export function GainersWidget() {
  const { addToWatchlist, isInWatchlist } = useStore();

  const { data: stocks, isLoading } = useQuery({
    queryKey: ['market-movers'],
    queryFn: getMarketMovers,
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="p-4 space-y-3">
        {[1, 2, 3, 4].map(i => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  const gainers = [...(stocks || [])].sort((a, b) => b.changePercent - a.changePercent).slice(0, 5);
  const losers = [...(stocks || [])].sort((a, b) => a.changePercent - b.changePercent).slice(0, 5);

  const StockRow = ({ stock, rank }: { stock: StockQuote; rank: number }) => {
    const isPositive = stock.change >= 0;
    const inWatchlist = isInWatchlist(stock.symbol);

    return (
      <div 
        className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors group"
        data-testid={`gainer-item-${stock.symbol}`}
      >
        <div className={cn(
          "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
          isPositive ? "bg-emerald-500/20 text-emerald-500" : "bg-rose-500/20 text-rose-500"
        )}>
          {rank}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-bold">{stock.symbol}</div>
          <div className="text-xs text-muted-foreground truncate">{stock.name}</div>
        </div>
        <div className="text-right">
          <div className="font-mono font-bold">${stock.price.toFixed(2)}</div>
          <div className={cn(
            "flex items-center justify-end text-xs font-medium",
            isPositive ? "text-emerald-500" : "text-rose-500"
          )}>
            {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(stock.changePercent)}%
          </div>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className={cn(
            "h-6 w-6 transition-opacity",
            inWatchlist ? "opacity-100 text-yellow-500" : "opacity-0 group-hover:opacity-100"
          )}
          onClick={() => !inWatchlist && addToWatchlist(stock.symbol, stock.name)}
          disabled={inWatchlist}
          data-testid={`button-watchlist-${stock.symbol}`}
        >
          <Star className={cn("h-3 w-3", inWatchlist && "fill-current")} />
        </Button>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full">
      <Tabs defaultValue="gainers" className="flex-1 flex flex-col">
        <div className="px-4 pt-4 border-b border-border/50">
          <TabsList className="grid w-full grid-cols-2 h-9">
            <TabsTrigger value="gainers" className="text-xs" data-testid="tab-gainers">
              <TrendingUp className="h-3 w-3 mr-1" />
              Top Gainers
            </TabsTrigger>
            <TabsTrigger value="losers" className="text-xs" data-testid="tab-losers">
              <TrendingDown className="h-3 w-3 mr-1" />
              Top Losers
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="gainers" className="flex-1 overflow-auto custom-scrollbar p-2 m-0 space-y-2">
          {gainers.map((stock, i) => (
            <StockRow key={stock.symbol} stock={stock} rank={i + 1} />
          ))}
        </TabsContent>

        <TabsContent value="losers" className="flex-1 overflow-auto custom-scrollbar p-2 m-0 space-y-2">
          {losers.map((stock, i) => (
            <StockRow key={stock.symbol} stock={stock} rank={i + 1} />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}
