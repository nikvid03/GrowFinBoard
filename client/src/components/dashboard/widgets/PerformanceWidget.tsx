import { useQuery } from '@tanstack/react-query';
import { useStore } from '@/store/useStore';
import { getQuote, StockQuote } from '@/lib/api';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown, DollarSign, BarChart3, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';

export function PerformanceWidget() {
  const { watchlist } = useStore();

  const { data: quotes, isLoading } = useQuery({
    queryKey: ['performance-quotes', watchlist.map(w => w.symbol).join(',')],
    queryFn: async () => {
      const results = await Promise.allSettled(
        watchlist.map(w => getQuote(w.symbol))
      );
      return results
        .filter((r): r is PromiseFulfilledResult<StockQuote> => r.status === 'fulfilled')
        .map(r => r.value);
    },
    enabled: watchlist.length > 0,
    refetchInterval: 60000,
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-20 w-full" />
        <div className="grid grid-cols-2 gap-4">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      </div>
    );
  }

  if (!quotes || quotes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6">
        <BarChart3 className="h-12 w-12 mb-3 opacity-50" />
        <p className="text-sm font-medium">No performance data</p>
        <p className="text-xs text-center">Add stocks to your watchlist to see performance metrics</p>
      </div>
    );
  }

  const totalValue = quotes.reduce((sum, q) => sum + q.price, 0);
  const avgChange = quotes.reduce((sum, q) => sum + q.changePercent, 0) / quotes.length;
  const gainers = quotes.filter(q => q.change > 0).length;
  const losers = quotes.filter(q => q.change < 0).length;
  const totalVolume = quotes.reduce((sum, q) => sum + q.volume, 0);
  const bestPerformer = [...quotes].sort((a, b) => b.changePercent - a.changePercent)[0];
  const worstPerformer = [...quotes].sort((a, b) => a.changePercent - b.changePercent)[0];

  return (
    <div className="p-6 h-full flex flex-col">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Activity className="h-4 w-4 text-primary" />
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Portfolio Overview</span>
        </div>
        <div className="flex items-baseline gap-3">
          <span className="text-3xl font-bold font-mono">${totalValue.toFixed(2)}</span>
          <span className={cn(
            "flex items-center text-sm font-medium",
            avgChange >= 0 ? "text-emerald-500" : "text-rose-500"
          )}>
            {avgChange >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
            {avgChange >= 0 ? '+' : ''}{avgChange.toFixed(2)}% avg
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <div className="flex items-center gap-2 text-emerald-500 mb-2">
            <TrendingUp className="h-4 w-4" />
            <span className="text-xs font-medium">Gainers</span>
          </div>
          <div className="text-2xl font-bold">{gainers}</div>
        </div>
        <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/20">
          <div className="flex items-center gap-2 text-rose-500 mb-2">
            <TrendingDown className="h-4 w-4" />
            <span className="text-xs font-medium">Losers</span>
          </div>
          <div className="text-2xl font-bold">{losers}</div>
        </div>
      </div>

      <div className="flex-1 space-y-4">
        <div className="p-3 rounded-lg bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Best Performer</div>
              <div className="font-bold">{bestPerformer.symbol}</div>
            </div>
            <div className="text-right">
              <div className="font-mono">${bestPerformer.price.toFixed(2)}</div>
              <div className="text-xs text-emerald-500 font-medium">
                +{bestPerformer.changePercent}%
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-muted/30">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground mb-1">Worst Performer</div>
              <div className="font-bold">{worstPerformer.symbol}</div>
            </div>
            <div className="text-right">
              <div className="font-mono">${worstPerformer.price.toFixed(2)}</div>
              <div className="text-xs text-rose-500 font-medium">
                {worstPerformer.changePercent}%
              </div>
            </div>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-muted/30">
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">Total Volume</div>
            <div className="font-mono text-sm">{(totalVolume / 1000000).toFixed(1)}M</div>
          </div>
        </div>
      </div>
    </div>
  );
}
