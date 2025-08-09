import { AppState, Task } from '../types';

export function formatYMD(d: Date) {
  return d.toISOString().slice(0, 10);
}

export function lastNDays(n: number) {
  const out: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    out.push(formatYMD(d));
  }
  return out;
}

export function countByDay(tasks: Task[], days: string[]) {
  const map = new Map<string, number>(days.map(d => [d, 0]));
  for (const t of tasks) {
    const day = (t.createdAt || '').slice(0, 10);
    if (map.has(day)) map.set(day, (map.get(day) ?? 0) + 1);
  }
  return days.map(d => map.get(d) ?? 0);
}

export function completedByDay(tasks: Task[], days: string[]) {
  const map = new Map<string, number>(days.map(d => [d, 0]));
  for (const t of tasks) {
    if (t.done && t.createdAt) {
      const day = t.createdAt.slice(0, 10);
      if (map.has(day)) map.set(day, (map.get(day) ?? 0) + 1);
    }
  }
  return days.map(d => map.get(d) ?? 0);
}

export function tasksByProject(state: AppState) {
  const counts = state.projects.map(p => ({
    name: p.name,
    value: state.tasks.filter(t => t.projectId === p.id).length
  }));
  return counts;
}

export function openVsDone(state: AppState) {
  const open = state.tasks.filter(t => !t.done).length;
  const done = state.tasks.filter(t => t.done).length;
  return { open, done };
}

export function throughputThisWeek(state: AppState) {
  // completadas últimos 7 días
  const today = new Date();
  const weekAgo = new Date();
  weekAgo.setDate(today.getDate() - 6);
  const count = state.tasks.filter(t => {
    if (!t.done) return false;
    const d = new Date(t.createdAt);
    return d >= new Date(weekAgo.toDateString()) && d <= today;
  }).length;
  return count;
}
