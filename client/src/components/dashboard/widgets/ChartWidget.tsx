import { useEffect, useState } from 'react';
import { WidgetConfig } from '@/store/useStore';
import { getChartData, ChartPoint } from '@/lib/mockApi';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useStore } from '@/store/useStore';

export function ChartWidget({ id, config }: { id: string, config: WidgetConfig }) {
  const [data, setData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const { updateWidget } = useStore();

  const fetchData = async () => {
    if (!config.symbol) return;
    setLoading(true);
    try {
      const points = await getChartData(config.symbol, config.interval || '1M');
      setData(points);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [config.symbol, config.interval]);

  const handleIntervalChange = (val: string) => {
    updateWidget(id, { interval: val as any });
  };

  if (loading) {
    return (
      <div className="p-4 h-full flex flex-col">
        <div className="flex justify-end mb-4"><Skeleton className="h-8 w-48" /></div>
        <Skeleton className="flex-1 w-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex justify-between items-center mb-4 px-2">
        <div className="flex items-baseline gap-2">
          <h3 className="text-lg font-bold">{config.symbol}</h3>
          <span className="text-xs text-muted-foreground">Price History</span>
        </div>
        <Tabs value={config.interval || '1M'} onValueChange={handleIntervalChange} className="h-8">
          <TabsList className="h-8 bg-muted/50">
            <TabsTrigger value="1D" className="text-xs px-2 h-6">1D</TabsTrigger>
            <TabsTrigger value="1W" className="text-xs px-2 h-6">1W</TabsTrigger>
            <TabsTrigger value="1M" className="text-xs px-2 h-6">1M</TabsTrigger>
            <TabsTrigger value="1Y" className="text-xs px-2 h-6">1Y</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      
      <div className="flex-1 min-h-0 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis 
              dataKey="date" 
              tick={{fontSize: 10, fill: 'hsl(var(--muted-foreground))'}} 
              axisLine={false}
              tickLine={false}
              minTickGap={30}
            />
            <YAxis 
              domain={['auto', 'auto']} 
              tick={{fontSize: 10, fill: 'hsl(var(--muted-foreground))'}} 
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'hsl(var(--popover))', 
                borderColor: 'hsl(var(--border))',
                borderRadius: '8px',
                fontSize: '12px'
              }}
              itemStyle={{ color: 'hsl(var(--foreground))' }}
            />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorValue)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
