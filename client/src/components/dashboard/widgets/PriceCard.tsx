import { WidgetConfig } from '@/store/useStore';
import { getQuote } from '@/lib/api';
import { ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuery } from '@tanstack/react-query';

export function PriceCard({ config }: { config: WidgetConfig }) {
  const refreshInterval = (config.refreshInterval || 30) * 1000;
  
  const { data: quote, isLoading } = useQuery({
    queryKey: ['quote', config.symbol],
    queryFn: () => getQuote(config.symbol || 'IBM'),
    enabled: !!config.symbol,
    refetchInterval: refreshInterval,
  });

  const showVolume = config.showVolume !== false;
  const showMarketCap = config.showMarketCap !== false;
  const showMetrics = showVolume || showMarketCap;

  if (isLoading || !quote) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>
    );
  }

  const isPositive = quote.change >= 0;

  return (
    <div className="p-6 h-full flex flex-col justify-between bg-gradient-to-br from-card to-muted/10" data-testid={`price-card-${config.symbol}`}>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold tracking-tight font-mono" data-testid="text-price">${quote.price.toLocaleString()}</h3>
          <p className="text-sm text-muted-foreground font-medium mt-1" data-testid="text-name">{quote.name}</p>
        </div>
        <div className={cn(
          "flex items-center px-2.5 py-1 rounded-full text-xs font-medium border",
          isPositive 
            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400" 
            : "bg-rose-500/10 text-rose-600 border-rose-500/20 dark:text-rose-400"
        )} data-testid="badge-change">
          {isPositive ? <ArrowUpRight className="h-3 w-3 mr-1" /> : <ArrowDownRight className="h-3 w-3 mr-1" />}
          {isPositive ? '+' : ''}{quote.changePercent}%
        </div>
      </div>
      
      {showMetrics && (
        <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
          {showVolume && (
            <div>
              <span className="text-muted-foreground block mb-1">Volume</span>
              <span className="font-mono font-medium" data-testid="text-volume">{(quote.volume / 1000000).toFixed(1)}M</span>
            </div>
          )}
          {showMarketCap && (
            <div>
              <span className="text-muted-foreground block mb-1">Mkt Cap</span>
              <span className="font-mono font-medium" data-testid="text-marketcap">{quote.marketCap}</span>
            </div>
          )}
        </div>
      )}

      <div className="absolute bottom-0 right-0 opacity-[0.03] pointer-events-none">
        <Activity size={120} />
      </div>
    </div>
  );
}
