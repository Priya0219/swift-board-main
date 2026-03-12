import { useState, useCallback, useEffect } from 'react';
import type { Task, Column, Board, Priority } from '@/types/kanban';
import { v4Fallback } from '@/lib/id';
import { useAuth } from '@/context/AuthContext';

const DEFAULT_BOARDS: Board[] = [
  { id: 'board-1', title: 'My Project', user_id: 'demo', created_at: new Date().toISOString() },
];

const DEFAULT_COLUMNS: Column[] = [
  { id: 'col-todo',     title: 'To Do',       board_id: 'board-1', order: 0 },
  { id: 'col-progress', title: 'In Progress', board_id: 'board-1', order: 1 },
  { id: 'col-done',     title: 'Done',        board_id: 'board-1', order: 2 },
];

const DEFAULT_TASKS: Task[] = [
  {
    id: 'task-1', title: 'Set up project structure',
    description: 'Initialize the project with Vite and install dependencies.',
    priority: 'high', created_at: new Date().toISOString(),
    column_id: 'col-done', board_id: 'board-1', user_id: 'demo',
  },
  {
    id: 'task-2', title: 'Design database schema',
    description: 'Create MongoDB collections for users, boards, columns and tasks.',
    priority: 'medium', created_at: new Date().toISOString(),
    column_id: 'col-progress', board_id: 'board-1', user_id: 'demo',
  },
  {
    id: 'task-3', title: 'Implement authentication',
    description: 'Integrate login/signup and JWT verification.',
    priority: 'urgent', created_at: new Date().toISOString(),
    column_id: 'col-todo', board_id: 'board-1', user_id: 'demo',
  },
];

function loadData<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useKanban() {
  const { user } = useAuth();
  const prefix = `kanban_${user?.email ?? 'guest'}`;

  const [boards, setBoards]       = useState<Board[]>( () => loadData(`${prefix}_boards`,      DEFAULT_BOARDS));
  const [columns, setColumns]     = useState<Column[]>(() => loadData(`${prefix}_columns`,     DEFAULT_COLUMNS));
  const [tasks, setTasks]         = useState<Task[]>(  () => loadData(`${prefix}_tasks`,       DEFAULT_TASKS));
  const [activeBoard, setActiveBoard] = useState<string>(() => loadData(`${prefix}_activeBoard`, 'board-1'));

  // Persist every change to localStorage
  useEffect(() => { localStorage.setItem(`${prefix}_boards`,      JSON.stringify(boards));      }, [boards,      prefix]);
  useEffect(() => { localStorage.setItem(`${prefix}_columns`,     JSON.stringify(columns));     }, [columns,     prefix]);
  useEffect(() => { localStorage.setItem(`${prefix}_tasks`,       JSON.stringify(tasks));       }, [tasks,       prefix]);
  useEffect(() => { localStorage.setItem(`${prefix}_activeBoard`, JSON.stringify(activeBoard)); }, [activeBoard, prefix]);

  const boardColumns = columns
    .filter(c => c.board_id === activeBoard)
    .sort((a, b) => a.order - b.order);

  const boardTasks = tasks.filter(t => t.board_id === activeBoard);

  const addTask = useCallback((title: string, description: string, priority: Priority, columnId: string) => {
    const task: Task = {
      id: v4Fallback(), title, description, priority,
      created_at: new Date().toISOString(),
      column_id: columnId, board_id: activeBoard, user_id: user?.id ?? 'demo',
    };
    setTasks(prev => [...prev, task]);
  }, [activeBoard, user]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const moveTask = useCallback((taskId: string, newColumnId: string) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, column_id: newColumnId } : t));
  }, []);

  const moveColumn = useCallback((sourceIndex: number, destIndex: number) => {
    setColumns(prev => {
      const boardCols = prev
        .filter(c => c.board_id === activeBoard)
        .sort((a, b) => a.order - b.order);
      const otherCols = prev.filter(c => c.board_id !== activeBoard);
      const [moved] = boardCols.splice(sourceIndex, 1);
      boardCols.splice(destIndex, 0, moved);
      const reordered = boardCols.map((c, i) => ({ ...c, order: i }));
      return [...otherCols, ...reordered];
    });
  }, [activeBoard]);

  const addColumn = useCallback((title: string) => {
    const boardCols = columns.filter(c => c.board_id === activeBoard);
    const col: Column = {
      id: v4Fallback(), title, board_id: activeBoard, order: boardCols.length,
    };
    setColumns(prev => [...prev, col]);
  }, [activeBoard, columns]);

  const addBoard = useCallback((title: string) => {
    const board: Board = {
      id: v4Fallback(), title, user_id: user?.id ?? 'demo', created_at: new Date().toISOString(),
    };
    setBoards(prev => [...prev, board]);
    const defaultCols: Column[] = [
      { id: v4Fallback(), title: 'To Do',       board_id: board.id, order: 0 },
      { id: v4Fallback(), title: 'In Progress', board_id: board.id, order: 1 },
      { id: v4Fallback(), title: 'Done',        board_id: board.id, order: 2 },
    ];
    setColumns(prev => [...prev, ...defaultCols]);
    setActiveBoard(board.id);
  }, [user]);

  return {
    boards, activeBoard, setActiveBoard, boardColumns, boardTasks,
    addTask, updateTask, deleteTask, moveTask, moveColumn, addColumn, addBoard,
  };
}
