export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  created_at: string;
  column_id: string;
  board_id: string;
  user_id: string;
}

export interface Column {
  id: string;
  title: string;
  board_id: string;
  order: number;
}

export interface Board {
  id: string;
  title: string;
  user_id: string;
  created_at: string;
}
