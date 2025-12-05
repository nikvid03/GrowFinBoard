import { useEffect, useState } from 'react';
import { WidgetConfig } from '@/store/useStore';
import { getChartData, ChartPoint } from '@/lib/api';
import { Area, AreaChart, Line, LineChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from '@/store/useStore';
import { useQuery } from '@tanstack/react-query';

export function ChartWidget({ id, config }: { id: string, config: WidgetConfig }) {
  const { updateWidget } = useStore();

  const { data, isLoading } = useQuery({
    queryKey: ['chart', config.symbol, config.interval],
    queryFn: () => getChartData(config.symbol || 'IBM', config.interval || '1M'),
    enabled: !!config.symbol,
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const handleIntervalChange = (val: string) => {
    updateWidget(id, { interval: val as any });
  };

  const handleTypeChange = (val: string) => {
    updateWidget(id, { chartType: val as any });
  };

  if (isLoading) {
    return (
      <div className="p-4 h-full flex flex-col">
        <div className="flex justify-end mb-4"><Skeleton className="h-8 w-48" /></div>
        <Skeleton className="flex-1 w-full" />
      </div>
    );
  }

  const renderChart = () => {
    const commonProps = {
      data: data,
      margin: { top: 10, right: 0, left: -20, bottom: 0 }
    };

    switch (config.chartType) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{fontSize: 10, fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} minTickGap={30} />
            <YAxis domain={['auto', 'auto']} tick={{fontSize: 10, fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} width={40} />
            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }} itemStyle={{ color: 'hsl(var(--foreground))' }} />
            <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
          </LineChart>
        );
      case 'candle': // Using Bar chart as approximation for candle in Recharts if full candle not available/complex
         return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{fontSize: 10, fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} minTickGap={30} />
            <YAxis domain={['auto', 'auto']} tick={{fontSize: 10, fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} width={40} />
            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }} itemStyle={{ color: 'hsl(var(--foreground))' }} />
            <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        );
      case 'area':
      default:
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id={`colorValue-${id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
            <XAxis dataKey="date" tick={{fontSize: 10, fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} minTickGap={30} />
            <YAxis domain={['auto', 'auto']} tick={{fontSize: 10, fill: 'hsl(var(--muted-foreground))'}} axisLine={false} tickLine={false} width={40} />
            <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }} itemStyle={{ color: 'hsl(var(--foreground))' }} />
            <Area type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill={`url(#colorValue-${id})`} />
          </AreaChart>
        );
    }
  };

  return (
    <div className="h-full flex flex-col p-4">
      <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
        <div className="flex items-baseline gap-2">
          <h3 className="text-lg font-bold">{config.symbol}</h3>
        </div>
        
        <div className="flex items-center gap-2">
           <Select value={config.chartType || 'area'} onValueChange={handleTypeChange}>
            <SelectTrigger className="h-8 w-[80px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="area">Area</SelectItem>
              <SelectItem value="line">Line</SelectItem>
              <SelectItem value="candle">Bar</SelectItem>
            </SelectContent>
          </Select>

          <Tabs value={config.interval || '1M'} onValueChange={handleIntervalChange} className="h-8">
            <TabsList className="h-8 bg-muted/50">
              <TabsTrigger value="1W" className="text-xs px-2 h-6">1W</TabsTrigger>
              <TabsTrigger value="1M" className="text-xs px-2 h-6">1M</TabsTrigger>
              <TabsTrigger value="1Y" className="text-xs px-2 h-6">1Y</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
      
      <div className="flex-1 min-h-0 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart() as any}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
