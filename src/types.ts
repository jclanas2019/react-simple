export type ID = string;

export type Task = {
  id: ID;
  projectId: ID;
  title: string;
  done: boolean;
  due?: string | null;
  notes?: string | null;
  createdAt: string; // ISO
};

export type Project = {
  id: ID;
  name: string;
  color?: string | null;
  createdAt: string; // ISO
};

export type AppState = {
  projects: Project[];
  tasks: Task[];
};

export type AppAction =
  | { type: 'HYDRATE'; payload: AppState }
  | { type: 'PROJECT_ADD'; payload: { name: string; color?: string | null } }
  | { type: 'PROJECT_RENAME'; payload: { id: ID; name: string } }
  | { type: 'PROJECT_DELETE'; payload: { id: ID } }
  | { type: 'TASK_ADD'; payload: { projectId: ID; title: string; due?: string | null; notes?: string | null } }
  | { type: 'TASK_TOGGLE'; payload: { id: ID } }
  | { type: 'TASK_UPDATE'; payload: { id: ID; title?: string; due?: string | null; notes?: string | null } }
  | { type: 'TASK_DELETE'; payload: { id: ID } };
