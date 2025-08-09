import { AppState } from '../types';

const KEY = 'app_state_v1';

export function saveState(state: AppState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function loadState(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AppState) : null;
  } catch {
    return null;
  }
}

export function initialState(): AppState {
  const hydrated = loadState();
  if (hydrated) return hydrated;

  // Semilla demo
  const now = new Date().toISOString();
  const p1 = crypto.randomUUID();
  const p2 = crypto.randomUUID();

  return {
    projects: [
      { id: p1, name: 'Proyecto Demo', color: '#2563eb', createdAt: now },
      { id: p2, name: 'Investigación', color: '#16a34a', createdAt: now },
    ],
    tasks: [
      { id: crypto.randomUUID(), projectId: p1, title: 'Tarea de ejemplo', done: false, createdAt: now },
      { id: crypto.randomUUID(), projectId: p1, title: 'Leer documentación', done: true, createdAt: now },
      { id: crypto.randomUUID(), projectId: p2, title: 'Prototipo de dashboard', done: false, createdAt: now },
    ],
  };
}
