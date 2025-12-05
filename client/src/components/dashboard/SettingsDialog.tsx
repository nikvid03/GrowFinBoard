import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useStore } from '@/store/useStore';
import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: Props) {
  const { dataSource, apiKey, setDataSource, setApiKey } = useStore();
  const [tempKey, setTempKey] = useState(apiKey);
  const [tempSource, setTempSource] = useState(dataSource);

  useEffect(() => {
    if (open) {
      setTempKey(apiKey);
      setTempSource(dataSource);
    }
  }, [open, apiKey, dataSource]);

  const handleSave = () => {
    setApiKey(tempKey);
    setDataSource(tempSource);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Data Settings</DialogTitle>
          <DialogDescription>
            Configure your data provider and API keys.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          <div className="space-y-4">
            <Label className="text-base">Data Source</Label>
            <RadioGroup 
              value={tempSource} 
              onValueChange={(v) => setTempSource(v as any)}
              className="grid grid-cols-2 gap-4"
            >
              <div>
                <RadioGroupItem value="mock" id="mock" className="peer sr-only" />
                <Label
                  htmlFor="mock"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <span className="text-lg font-bold mb-1">Mock Data</span>
                  <span className="text-xs text-muted-foreground text-center">Simulated real-time data for testing</span>
                </Label>
              </div>
              <div>
                <RadioGroupItem value="alphavantage" id="av" className="peer sr-only" />
                <Label
                  htmlFor="av"
                  className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                >
                  <span className="text-lg font-bold mb-1">Alpha Vantage</span>
                  <span className="text-xs text-muted-foreground text-center">Real market data via API</span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {tempSource === 'alphavantage' && (
            <div className="space-y-2">
              <Label htmlFor="apiKey">Alpha Vantage API Key</Label>
              <Input
                id="apiKey"
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder="Enter your API key..."
                type="password"
              />
              <p className="text-xs text-muted-foreground">
                Don't have a key? Get a free one at <a href="https://www.alphavantage.co/support/#api-key" target="_blank" rel="noreferrer" className="underline text-primary">alphavantage.co</a>
              </p>
              
              <Alert variant="destructive" className="mt-2 bg-destructive/10 text-destructive border-destructive/20">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Rate Limit Warning</AlertTitle>
                <AlertDescription>
                  Free API keys are limited to 5 calls per minute and 500 per day.
                </AlertDescription>
              </Alert>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Configuration</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
