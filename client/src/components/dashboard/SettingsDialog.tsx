import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useStore, DataSource } from '@/store/useStore';
import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { fetchApiStatus } from '@/lib/api';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: Props) {
  const { dataSource, apiStatus, setDataSource, setApiStatus } = useStore();
  const [tempSource, setTempSource] = useState<DataSource>(dataSource);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setTempSource(dataSource);
      setLoading(true);
      fetchApiStatus().then(status => {
        setApiStatus(status);
        setLoading(false);
      });
    }
  }, [open, dataSource, setApiStatus]);

  const handleSave = () => {
    setDataSource(tempSource);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>Data Settings</DialogTitle>
          <DialogDescription>
            Choose your preferred data provider. API keys are securely managed on the server.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6 py-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Checking API availability...</span>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <Label className="text-base">Data Source</Label>
                <RadioGroup 
                  value={tempSource} 
                  onValueChange={(v) => setTempSource(v as DataSource)}
                  className="grid grid-cols-3 gap-4"
                >
                  <div>
                    <RadioGroupItem value="mock" id="mock" className="peer sr-only" />
                    <Label
                      htmlFor="mock"
                      className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer h-full"
                      data-testid="radio-mock"
                    >
                      <span className="text-sm font-bold mb-1">Mock Data</span>
                      <span className="text-xs text-muted-foreground text-center">Simulated data for testing</span>
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem 
                      value="alphavantage" 
                      id="av" 
                      className="peer sr-only" 
                      disabled={!apiStatus.alphaVantage}
                    />
                    <Label
                      htmlFor="av"
                      className={`flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary h-full ${!apiStatus.alphaVantage ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      data-testid="radio-alphavantage"
                    >
                      <div className="flex items-center gap-1 mb-1">
                        <span className="text-sm font-bold">Alpha Vantage</span>
                        {apiStatus.alphaVantage ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <AlertCircle className="h-3 w-3 text-destructive" />
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground text-center">
                        {apiStatus.alphaVantage ? 'API key configured' : 'API key missing'}
                      </span>
                    </Label>
                  </div>
                  <div>
                    <RadioGroupItem 
                      value="finnhub" 
                      id="fh" 
                      className="peer sr-only"
                      disabled={!apiStatus.finnhub}
                    />
                    <Label
                      htmlFor="fh"
                      className={`flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary h-full ${!apiStatus.finnhub ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      data-testid="radio-finnhub"
                    >
                      <div className="flex items-center gap-1 mb-1">
                        <span className="text-sm font-bold">Finnhub</span>
                        {apiStatus.finnhub ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <AlertCircle className="h-3 w-3 text-destructive" />
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground text-center">
                        {apiStatus.finnhub ? 'API key configured' : 'API key missing'}
                      </span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {(tempSource === 'alphavantage' || tempSource === 'finnhub') && (
                <Alert className="bg-muted/50 border-border">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Rate Limits Apply</AlertTitle>
                  <AlertDescription>
                    {tempSource === 'alphavantage' 
                      ? 'Alpha Vantage free tier: 5 calls/minute, 500 calls/day.'
                      : 'Finnhub free tier: 60 calls/minute.'}
                    {' '}Data is cached for 5 minutes to reduce API calls.
                  </AlertDescription>
                </Alert>
              )}

              <div className="text-xs text-muted-foreground space-y-1">
                <p>API keys are securely stored as environment secrets on the server.</p>
                <p>Contact your administrator to add or update API keys.</p>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading} data-testid="button-save">
            Save Configuration
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
