import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { GripVertical, X, Settings, MoreVertical } from 'lucide-react';
import { useStore } from '@/store/useStore';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';

interface WidgetWrapperProps {
  id: string;
  children: React.ReactNode;
  title?: string;
  onEdit?: () => void;
}

export function WidgetWrapper({ id, children, title, onEdit }: WidgetWrapperProps) {
  const { isEditMode, removeWidget } = useStore();
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <Card 
      ref={setNodeRef} 
      style={style}
      className={cn(
        "flex flex-col h-full overflow-hidden transition-shadow duration-200 group",
        isDragging ? "shadow-2xl ring-2 ring-primary opacity-90 scale-[1.02]" : "hover:shadow-md",
        "border-border/50 bg-card/50 backdrop-blur-sm"
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 border-b border-border/50 bg-muted/20 h-12 shrink-0">
        <div className="flex items-center gap-2 overflow-hidden">
          {isEditMode && (
            <div 
              {...attributes} 
              {...listeners}
              className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted transition-colors"
            >
              <GripVertical className="h-4 w-4" />
            </div>
          )}
          <CardTitle className="text-sm font-medium truncate text-muted-foreground group-hover:text-foreground transition-colors">
            {title}
          </CardTitle>
        </div>

        <div className="flex items-center gap-1">
          {isEditMode ? (
            <>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-7 w-7 text-muted-foreground hover:text-primary"
                onClick={onEdit}
              >
                <Settings className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-7 w-7 text-muted-foreground hover:text-destructive"
                onClick={() => removeWidget(id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </>
          ) : (
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>Configure</DropdownMenuItem>
                <DropdownMenuItem onClick={() => removeWidget(id)} className="text-destructive">Remove</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-0 min-h-[150px] relative overflow-hidden">
        {children}
      </CardContent>
    </Card>
  );
}
