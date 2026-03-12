import { Draggable } from '@hello-pangea/dnd';
import { GripVertical, Pencil, Trash2, Clock } from 'lucide-react';
import type { Task, Priority } from '@/types/kanban';
import { formatDistanceToNow } from 'date-fns';

interface TaskCardProps {
  task: Task;
  index: number;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const priorityConfig: Record<Priority, { label: string; className: string }> = {
  low:    { label: 'Low',    className: 'bg-priority-low/15 text-priority-low' },
  medium: { label: 'Medium', className: 'bg-priority-medium/15 text-priority-medium' },
  high:   { label: 'High',   className: 'bg-priority-high/15 text-priority-high' },
  urgent: { label: 'Urgent', className: 'bg-priority-urgent/15 text-priority-urgent' },
};

export function TaskCard({ task, index, onEdit, onDelete }: TaskCardProps) {
  const p = priorityConfig[task.priority];

  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`group rounded-lg border bg-card p-3 shadow-sm transition-all ${
            snapshot.isDragging ? 'rotate-2 shadow-lg ring-2 ring-primary/30' : 'hover:shadow-md'
          }`}
        >
          <div className="mb-2 flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <div
                {...provided.dragHandleProps}
                className="cursor-grab text-muted-foreground/50 hover:text-muted-foreground"
              >
                <GripVertical className="h-4 w-4" />
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${p.className}`}>
                {p.label}
              </span>
            </div>
            <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={() => onEdit(task)}
                className="rounded p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => onDelete(task.id)}
                className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <h4 className="mb-1 text-sm font-semibold leading-snug">{task.title}</h4>
          {task.description && (
            <p className="mb-2 line-clamp-2 text-xs text-muted-foreground leading-relaxed">
              {task.description}
            </p>
          )}
          <div className="flex items-center gap-1 text-[10px] text-muted-foreground/70">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(task.created_at), { addSuffix: true })}
          </div>
        </div>
      )}
    </Draggable>
  );
}
