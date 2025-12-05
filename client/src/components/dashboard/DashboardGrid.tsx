import { useState } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import { useStore, WidgetItem } from '@/store/useStore';
import { WidgetWrapper } from './WidgetWrapper';
import { PriceCard } from './widgets/PriceCard';
import { ChartWidget } from './widgets/ChartWidget';
import { StockTable } from './widgets/StockTable';
import { EditWidgetDialog } from './EditWidgetDialog';

export function DashboardGrid() {
  const { widgets, reorderWidgets, isEditMode } = useStore();
  const [editingWidgetId, setEditingWidgetId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = widgets.findIndex((w) => w.id === active.id);
      const newIndex = widgets.findIndex((w) => w.id === over.id);
      reorderWidgets(arrayMove(widgets, oldIndex, newIndex));
    }
  };

  const renderWidgetContent = (widget: WidgetItem) => {
    switch (widget.type) {
      case 'card':
        return <PriceCard config={widget.config} />;
      case 'chart':
        return <ChartWidget id={widget.id} config={widget.config} />;
      case 'table':
        return <StockTable />;
      default:
        return <div className="p-4">Unknown Widget</div>;
    }
  };

  return (
    <>
      <DndContext 
        sensors={sensors} 
        collisionDetection={closestCenter} 
        onDragEnd={handleDragEnd}
        autoScroll={false}
      >
        <SortableContext 
          items={widgets.map(w => w.id)} 
          strategy={rectSortingStrategy}
          disabled={!isEditMode}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-20">
            {widgets.map((widget) => (
              <div 
                key={widget.id} 
                className={widget.type === 'chart' || widget.type === 'table' ? 'col-span-1 md:col-span-2 row-span-2 h-[400px]' : 'col-span-1 h-[200px]'}
              >
                <WidgetWrapper 
                  id={widget.id} 
                  title={widget.config.title}
                  onEdit={() => setEditingWidgetId(widget.id)}
                >
                  {renderWidgetContent(widget)}
                </WidgetWrapper>
              </div>
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <EditWidgetDialog 
        open={!!editingWidgetId} 
        onOpenChange={(open) => !open && setEditingWidgetId(null)}
        widgetId={editingWidgetId}
      />
    </>
  );
}
