export interface Todo {
  id: string;
  text: string;
  completed: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp?: string; // Video timestamp reference
}

export interface Note {
  id: string;
  content: string;
  timestamp: number; // Last edited
}

export type SidebarTab = 'chat' | 'todo' | 'notes' | 'calendar';

export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  time: string;
}
