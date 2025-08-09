import { useMemo } from 'react';
import { useAppStore } from '../../../store/appStore';
import { completedByDay, countByDay, lastNDays } from '../../../utils/metrics';
import EChart from '../../charts/EChart';

export default function TasksOverTime() {
  const { state } = useAppStore();

  const { days, createdSeries, completedSeries } = useMemo(() => {
    const days = lastNDays(14);
    return {
      days,
      createdSeries: countByDay(state.tasks, days),
      completedSeries: completedByDay(state.tasks, days),
    };
  }, [state.tasks]);

  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Creadas', 'Completadas'] },
    grid: { left: 40, right: 20, bottom: 30, top: 40 },
    xAxis: { type: 'category', data: days },
    yAxis: { type: 'value' },
    series: [
      {
        name: 'Creadas',
        type: 'line',
        smooth: true,
        areaStyle: {},
        data: createdSeries,
      },
      {
        name: 'Completadas',
        type: 'line',
        smooth: true,
        areaStyle: {},
        data: completedSeries,
      },
    ],
  };

  return (
    <div className="card">
      <div className="font-semibold mb-2">Actividad (14 días)</div>
      <EChart option={option} height={300} />
    </div>
  );
}
