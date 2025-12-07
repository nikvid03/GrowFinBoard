import { Button } from '@/components/ui/button';
import { useStore } from '@/store/useStore';
import { LayoutGrid, Plus, Moon, Sun, RotateCcw, Edit3, Check, Settings2, Activity, Download, Upload, Zap } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';
import { SettingsDialog } from '@/components/dashboard/SettingsDialog';
import { useState, useEffect } from 'react';
import saveAs from 'file-saver';
import { useToast } from '@/hooks/use-toast';
import { fetchApiStatus } from '@/lib/api';

export function Header() {
  const { isEditMode, setEditMode, theme, toggleTheme, addWidget, resetDashboard, dataSource, widgets, setApiStatus } = useStore();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchApiStatus().then(setApiStatus);
  }, [setApiStatus]);

  const handleExport = () => {
    const config = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      widgets,
      theme,
      dataSource
    };
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    saveAs(blob, `finboard-config-${new Date().toISOString().split('T')[0]}.json`);
    toast({ title: "Export Successful", description: "Dashboard configuration downloaded." });
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const config = JSON.parse(event.target?.result as string);
            if (config.widgets) {
              useStore.setState({ widgets: config.widgets });
              toast({ title: "Import Successful", description: "Dashboard configuration restored." });
            }
          } catch (err) {
            toast({ title: "Import Failed", description: "Invalid configuration file.", variant: "destructive" });
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const getDataSourceBadge = () => {
    if (dataSource === 'mock') return null;
    
    const isAlphaVantage = dataSource === 'alphavantage';
    const label = isAlphaVantage ? 'ALPHA VANTAGE' : 'FINNHUB';
    const color = isAlphaVantage ? 'emerald' : 'blue';
    
    return (
      <Badge 
        variant="secondary" 
        className={`ml-2 text-xs font-mono bg-${color}-500/10 text-${color}-600 border-${color}-500/20`}
        data-testid="badge-data-source"
      >
        <Activity className="h-3 w-3 mr-1" />
        {label}
      </Badge>
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold text-xl">
            F
          </div>
          <h1 className="text-xl font-bold tracking-tight hidden md:block">FinBoard</h1>
          <Badge variant="outline" className="ml-2 text-xs font-normal hidden sm:flex">v1.0.0</Badge>
          {dataSource !== 'mock' && (
            <Badge 
              variant="secondary" 
              className="ml-2 text-xs font-mono bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
              data-testid="badge-live-api"
            >
              <Zap className="h-3 w-3 mr-1" />
              {dataSource === 'alphavantage' ? 'ALPHA VANTAGE' : 'FINNHUB'}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 mr-2 border-r pr-4 border-border/50">
             <Button
              variant={isEditMode ? "default" : "ghost"}
              size="sm"
              onClick={() => setEditMode(!isEditMode)}
              className={isEditMode ? "animate-pulse" : ""}
              data-testid="button-edit-mode"
            >
              {isEditMode ? <Check className="h-4 w-4 mr-2" /> : <Edit3 className="h-4 w-4 mr-2" />}
              {isEditMode ? 'Done Editing' : 'Customize'}
            </Button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2" data-testid="button-add-widget">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Widget</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => addWidget('card')} data-testid="menu-add-card">
                Price Card
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addWidget('chart')} data-testid="menu-add-chart">
                Price Chart
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addWidget('table')} data-testid="menu-add-table">
                Market Table
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
               <Button variant="ghost" size="icon" title="Export/Import" data-testid="button-export-import">
                <Download className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExport} data-testid="menu-export">
                <Download className="h-4 w-4 mr-2" /> Export Config
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleImport} data-testid="menu-import">
                <Upload className="h-4 w-4 mr-2" /> Import Config
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} title="Data Settings" data-testid="button-settings">
            <Settings2 className="h-4 w-4" />
          </Button>

          <Button variant="ghost" size="icon" onClick={toggleTheme} data-testid="button-theme">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          
          <Button variant="ghost" size="icon" onClick={resetDashboard} title="Reset Dashboard" data-testid="button-reset">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </header>
  );
}
