import { Droppable, type DraggableProvided } from '@hello-pangea/dnd';
import { GripVertical, Plus } from 'lucide-react';
import type { Column, Task } from '@/types/kanban';
import { TaskCard } from './TaskCard';

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  provided: DraggableProvided;
  onAddTask: (columnId: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

const columnAccents: Record<string, string> = {
  'To Do': 'bg-column-todo',
  'In Progress': 'bg-column-progress',
  'Done': 'bg-column-done',
};

export function KanbanColumn({ column, tasks, provided, onAddTask, onEditTask, onDeleteTask }: KanbanColumnProps) {
  const accent = columnAccents[column.title] || 'bg-primary';

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      className="flex w-72 flex-shrink-0 flex-col rounded-xl bg-secondary/50 md:w-80"
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          {/* Drag handle for column */}
          <div
            {...provided.dragHandleProps}
            className="cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing"
            title="Drag to reorder column"
          >
            <GripVertical className="h-4 w-4" />
          </div>
          <div className={`h-2.5 w-2.5 rounded-full ${accent}`} />
          <h3 className="text-sm font-semibold">{column.title}</h3>
          <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-muted px-1.5 text-[10px] font-bold text-muted-foreground">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(column.id)}
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Droppable area for tasks */}
      <Droppable droppableId={column.id} type="TASK">
        {(dropProvided, snapshot) => (
          <div
            ref={dropProvided.innerRef}
            {...dropProvided.droppableProps}
            className={`kanban-scrollbar flex flex-1 flex-col gap-2 overflow-y-auto px-3 pb-3 transition-colors ${
              snapshot.isDraggingOver ? 'bg-primary/5' : ''
            }`}
            style={{ minHeight: 80 }}
          >
            {tasks.map((task, i) => (
              <TaskCard key={task.id} task={task} index={i} onEdit={onEditTask} onDelete={onDeleteTask} />
            ))}
            {dropProvided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}
