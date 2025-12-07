import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useStore, RefreshInterval } from '@/store/useStore';
import { useEffect, useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  widgetId: string | null;
}

export function EditWidgetDialog({ open, onOpenChange, widgetId }: Props) {
  const { widgets, updateWidget } = useStore();
  const widget = widgets.find(w => w.id === widgetId);
  
  const [title, setTitle] = useState('');
  const [symbol, setSymbol] = useState('');
  const [refreshInterval, setRefreshInterval] = useState<RefreshInterval>(30);
  const [chartType, setChartType] = useState<'line' | 'area' | 'candle'>('area');
  const [interval, setInterval] = useState<'1D' | '1W' | '1M' | '1Y'>('1M');
  const [showVolume, setShowVolume] = useState(true);
  const [showMarketCap, setShowMarketCap] = useState(true);

  useEffect(() => {
    if (widget) {
      setTitle(widget.config.title || '');
      setSymbol(widget.config.symbol || '');
      setRefreshInterval(widget.config.refreshInterval || 30);
      setChartType(widget.config.chartType || 'area');
      setInterval(widget.config.interval || '1M');
      setShowVolume(widget.config.showVolume !== false);
      setShowMarketCap(widget.config.showMarketCap !== false);
    }
  }, [widget]);

  const handleSave = () => {
    if (widgetId) {
      updateWidget(widgetId, { 
        title, 
        symbol: symbol.toUpperCase(),
        refreshInterval,
        chartType,
        interval,
        showVolume,
        showMarketCap
      });
      onOpenChange(false);
    }
  };

  if (!widget) return null;

  const isChartWidget = widget.type === 'chart';
  const isCardWidget = widget.type === 'card';
  const needsSymbol = widget.type === 'card' || widget.type === 'chart';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Configure Widget</DialogTitle>
          <DialogDescription>
            Customize your {widget.type} widget settings
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="display">Display</TabsTrigger>
          </TabsList>
          
          <TabsContent value="general" className="space-y-4 pt-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="title" className="text-right">
                Title
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="col-span-3"
                data-testid="input-widget-title"
              />
            </div>
            
            {needsSymbol && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="symbol" className="text-right">
                  Symbol
                </Label>
                <Input
                  id="symbol"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  className="col-span-3"
                  placeholder="AAPL"
                  data-testid="input-widget-symbol"
                />
              </div>
            )}
            
            {(isCardWidget || isChartWidget) && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Refresh</Label>
                <Select 
                  value={String(refreshInterval)} 
                  onValueChange={(v) => setRefreshInterval(Number(v) as RefreshInterval)}
                >
                  <SelectTrigger className="col-span-3" data-testid="select-refresh">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">Every 15 seconds</SelectItem>
                    <SelectItem value="30">Every 30 seconds</SelectItem>
                    <SelectItem value="60">Every minute</SelectItem>
                    <SelectItem value="300">Every 5 minutes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="display" className="space-y-4 pt-4">
            {isChartWidget && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Chart Type</Label>
                  <Select value={chartType} onValueChange={(v) => setChartType(v as typeof chartType)}>
                    <SelectTrigger className="col-span-3" data-testid="select-chart-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="line">Line Chart</SelectItem>
                      <SelectItem value="area">Area Chart</SelectItem>
                      <SelectItem value="candle">Candlestick</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Time Period</Label>
                  <Select value={interval} onValueChange={(v) => setInterval(v as typeof interval)}>
                    <SelectTrigger className="col-span-3" data-testid="select-interval">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1D">1 Day</SelectItem>
                      <SelectItem value="1W">1 Week</SelectItem>
                      <SelectItem value="1M">1 Month</SelectItem>
                      <SelectItem value="1Y">1 Year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
            
            {isCardWidget && (
              <>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Show Volume</Label>
                  <div className="col-span-3">
                    <Switch 
                      checked={showVolume} 
                      onCheckedChange={setShowVolume}
                      data-testid="switch-volume"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">Show Mkt Cap</Label>
                  <div className="col-span-3">
                    <Switch 
                      checked={showMarketCap} 
                      onCheckedChange={setShowMarketCap}
                      data-testid="switch-marketcap"
                    />
                  </div>
                </div>
              </>
            )}
            
            {!isChartWidget && !isCardWidget && (
              <p className="text-center text-muted-foreground py-4">
                No additional display options for this widget type
              </p>
            )}
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel-widget">
            Cancel
          </Button>
          <Button onClick={handleSave} data-testid="button-save-widget">
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
