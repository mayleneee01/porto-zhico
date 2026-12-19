'use client';

import { useOptimistic, useState, useTransition, type ReactNode } from 'react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { reorderItems } from '@/app/admin/actions';
import type { Section } from '@/app/admin/sections';
import { GripVertical, ChevronUp, ChevronDown } from 'lucide-react';

interface Props<T extends { id: string }> {
  items: T[];
  model: Section;
  renderItem: (item: T) => ReactNode;
}

export default function DraggableList<T extends { id: string }>({ items, model, renderItem }: Props<T>) {
  const [ordered, setOrdered] = useOptimistic(items);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  function onDragEnd({ source, destination }: DropResult) {
    if (!destination || source.index === destination.index || pending) return;
    move(source.index, destination.index);
  }

  function move(from: number, to: number) {
    const next = [...ordered];
    next.splice(to, 0, ...next.splice(from, 1));
    startTransition(async () => {
      setError(false);
      setOrdered(next);
      try {
        await reorderItems(model, next.map(({ id }, order) => ({ id, order })));
      } catch {
        setError(true);
      }
    });
  }

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      {error && <p role="alert">Could not save order. Refresh and try again.</p>}
      <Droppable droppableId={model}>
        {provided => (
          <div {...provided.droppableProps} ref={provided.innerRef} aria-busy={pending}>
            {ordered.map((item, index) => (
              <Draggable key={item.id} draggableId={item.id} index={index} isDragDisabled={pending}>
                {(drag, state) => (
                  <div ref={drag.innerRef} {...drag.draggableProps} className="item-row" data-dragging={state.isDragging}>
                    <div {...drag.dragHandleProps} className="grip" aria-label={'Move item ' + (index + 1)}>
                      <GripVertical size={18} />
                    </div>
                    <div className="order-buttons">
                      <button disabled={pending || index === 0} aria-label={`Move item ${index + 1} up`} onClick={() => move(index, index - 1)}><ChevronUp size={16} /></button>
                      <button disabled={pending || index === ordered.length - 1} aria-label={`Move item ${index + 1} down`} onClick={() => move(index, index + 1)}><ChevronDown size={16} /></button>
                    </div>
                    {renderItem(item)}
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
