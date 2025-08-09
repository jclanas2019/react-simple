import { useMemo } from 'react';
import { useAppStore } from '../../store/appStore';
import KpiCard from './KpiCard';

export default function KpisRow() {
  const { state } = useAppStore();
  const { totalTasks, totalProjects, open, done } = useMemo(() => ({
    totalTasks: state.tasks.length,
    totalProjects: state.projects.length,
    open: state.tasks.filter(t => !t.done).length,
    done: state.tasks.filter(t => t.done).length,
  }), [state]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <KpiCard title="Proyectos" value={totalProjects} />
      <KpiCard title="Tareas totales" value={totalTasks} />
      <KpiCard title="Abiertas" value={open} />
      <KpiCard title="Completadas" value={done} />
    </div>
  );
}
