import { useState } from 'react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import { KanbanColumn } from './KanbanColumn';
import { TaskDialog } from './TaskDialog';
import { NewBoardDialog } from './NewBoardDialog';
import { Navbar } from './Navbar';
import { useKanban } from '@/hooks/useKanban';
import type { Task, Priority } from '@/types/kanban';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function KanbanBoard() {
  const {
    boards, activeBoard, setActiveBoard, boardColumns, boardTasks,
    addTask, updateTask, deleteTask, moveTask, moveColumn, addColumn, addBoard,
  } = useKanban();

  const [taskDialog, setTaskDialog] = useState<{ open: boolean; columnId: string; task?: Task | null }>({
    open: false, columnId: '', task: null,
  });
  const [boardDialog, setBoardDialog] = useState(false);

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { draggableId, destination, source, type } = result;

    if (type === 'COLUMN') {
      if (source.index !== destination.index) moveColumn(source.index, destination.index);
      return;
    }

    if (source.droppableId !== destination.droppableId) {
      moveTask(draggableId, destination.droppableId);
    }
  };

  const handleSaveTask = (title: string, description: string, priority: Priority) => {
    if (taskDialog.task) {
      updateTask(taskDialog.task.id, { title, description, priority });
    } else {
      addTask(title, description, priority, taskDialog.columnId);
    }
  };

  const currentBoard = boards.find(b => b.id === activeBoard);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar
        boards={boards}
        activeBoard={activeBoard}
        onBoardSelect={setActiveBoard}
        onNewBoard={() => setBoardDialog(true)}
      />

      {/* Board header */}
      <div className="border-b bg-card/50 px-4 py-4 md:px-6">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between">
          <div>
            <h1 className="font-heading text-xl font-bold md:text-2xl">{currentBoard?.title || 'Board'}</h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {boardTasks.length} task{boardTasks.length !== 1 ? 's' : ''} · {boardColumns.length} column{boardColumns.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => {
            const title = prompt('Column name:');
            if (title?.trim()) addColumn(title.trim());
          }}>
            <Plus className="mr-1 h-4 w-4" /> Column
          </Button>
        </div>
      </div>

      {/* Kanban columns */}
      <div className="flex-1 overflow-x-auto px-4 py-6 md:px-6">
        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="board-columns" type="COLUMN" direction="horizontal">
            {(provided) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className="mx-auto flex max-w-screen-2xl gap-4 md:gap-5"
              >
                {boardColumns.map((col, index) => (
                  <Draggable key={col.id} draggableId={col.id} index={index}>
                    {(provided) => (
                      <KanbanColumn
                        column={col}
                        tasks={boardTasks.filter(t => t.column_id === col.id)}
                        provided={provided}
                        onAddTask={columnId => setTaskDialog({ open: true, columnId, task: null })}
                        onEditTask={task => setTaskDialog({ open: true, columnId: task.column_id, task })}
                        onDeleteTask={deleteTask}
                      />
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      <TaskDialog
        open={taskDialog.open}
        onClose={() => setTaskDialog({ open: false, columnId: '', task: null })}
        onSave={handleSaveTask}
        task={taskDialog.task}
      />

      <NewBoardDialog
        open={boardDialog}
        onClose={() => setBoardDialog(false)}
        onSave={addBoard}
      />
    </div>
  );
}
