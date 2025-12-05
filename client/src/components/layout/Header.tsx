import { Button } from '@/components/ui/button';
import { useStore } from '@/store/useStore';
import { LayoutGrid, Plus, Moon, Sun, RotateCcw, Edit3, Check, Settings2, Activity, Download, Upload } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '@/components/ui/badge';
import { SettingsDialog } from '@/components/dashboard/SettingsDialog';
import { useState } from 'react';
import { saveAs } from 'file-saver';
import { useToast } from '@/hooks/use-toast';

export function Header() {
  const { isEditMode, setEditMode, theme, toggleTheme, addWidget, resetDashboard, dataSource, widgets } = useStore();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { toast } = useToast();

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

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between py-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold text-xl">
            F
          </div>
          <h1 className="text-xl font-bold tracking-tight hidden md:block">FinBoard</h1>
          <Badge variant="outline" className="ml-2 text-xs font-normal hidden sm:flex">v1.0.0</Badge>
          {dataSource === 'alphavantage' && (
            <Badge variant="secondary" className="ml-2 text-xs font-mono bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
              <Activity className="h-3 w-3 mr-1" />
              LIVE API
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
            >
              {isEditMode ? <Check className="h-4 w-4 mr-2" /> : <Edit3 className="h-4 w-4 mr-2" />}
              {isEditMode ? 'Done Editing' : 'Customize'}
            </Button>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Widget</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => addWidget('card')}>
                Price Card
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addWidget('chart')}>
                Price Chart
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => addWidget('table')}>
                Market Table
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
               <Button variant="ghost" size="icon" title="Export/Import">
                <Download className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleExport}>
                <Download className="h-4 w-4 mr-2" /> Export Config
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleImport}>
                <Upload className="h-4 w-4 mr-2" /> Import Config
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="icon" onClick={() => setSettingsOpen(true)} title="Data Settings">
            <Settings2 className="h-4 w-4" />
          </Button>

          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          
          <Button variant="ghost" size="icon" onClick={resetDashboard} title="Reset Dashboard">
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </header>
  );
}
