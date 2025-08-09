import { useEffect, useState } from 'react';
import EChart from './components/EChart';

type KPIs = { projects: number; tasks: number; open: number; done: number };
type Activity = { days: string[]; created: number[]; completed: number[] };
type ByProject = { name: string; value: number }[];

export default function App() {
  const [kpis, setKpis] = useState<KPIs | null>(null);
  const [act, setAct] = useState<Activity | null>(null);
  const [byProject, setByProject] = useState<ByProject>([]);

  useEffect(() => {
    (async () => {
      const [k, a, b] = await Promise.all([
        fetch('/api/kpis').then(r => r.json()),
        fetch('/api/activity?days=14').then(r => r.json()),
        fetch('/api/by-project').then(r => r.json()),
      ]);
      setKpis(k); setAct(a); setByProject(b);
    })().catch(console.error);
  }, []);

  const actividadOption = act ? {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Creadas','Completadas'], top: 10 },
    grid: { left: 40, right: 20, bottom: 30, top: 40 },
    xAxis: { type: 'category', data: act.days },
    yAxis: { type: 'value' },
    series: [
      { name: 'Creadas', type: 'line', smooth: true, areaStyle: {}, data: act.created },
      { name: 'Completadas', type: 'line', smooth: true, areaStyle: {}, data: act.completed },
    ],
  } : null;

  const donaOption = kpis ? {
    tooltip: { trigger: 'item' },
    legend: { top: 'bottom' },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      label: { show: false },
      data: [
        { value: kpis.open, name: 'Abiertas' },
        { value: kpis.done, name: 'Completadas' },
      ],
    }],
  } : null;

  const byProjectOption = byProject.length ? {
    tooltip: { trigger: 'axis' },
    grid: { left: 60, right: 20, bottom: 40, top: 10 },
    xAxis: { type: 'category', data: byProject.map(d => d.name), axisLabel: { interval: 0, rotate: 20 } },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: byProject.map(d => d.value) }],
  } : null;

  return (
    <div className="min-h-screen p-6 bg-gray-50 space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card">
          <div className="text-sm text-gray-500">Proyectos</div>
          <div className="text-2xl font-semibold">{kpis?.projects ?? '—'}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-500">Tareas</div>
          <div className="text-2xl font-semibold">{kpis?.tasks ?? '—'}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-500">Abiertas</div>
          <div className="text-2xl font-semibold">{kpis?.open ?? '—'}</div>
        </div>
        <div className="card">
          <div className="text-sm text-gray-500">Completadas</div>
          <div className="text-2xl font-semibold">{kpis?.done ?? '—'}</div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card lg:col-span-2">{actividadOption && <EChart option={actividadOption} height={360} />}</div>
        <div className="card">{donaOption && <EChart option={donaOption} height={360} />}</div>
      </div>

      <div className="card">{byProjectOption && <EChart option={byProjectOption} height={360} />}</div>
    </div>
  );
}
