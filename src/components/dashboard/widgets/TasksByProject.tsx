import { useMemo } from 'react';
import { useAppStore } from '../../../store/appStore';
import { tasksByProject } from '../../../utils/metrics';
import EChart from '../../charts/EChart';

export default function TasksByProject() {
  const { state } = useAppStore();
  const data = useMemo(() => tasksByProject(state), [state]);

  const option = {
    tooltip: { trigger: 'axis' },
    grid: { left: 60, right: 20, bottom: 40, top: 10 },
    xAxis: { type: 'category', data: data.map(d => d.name), axisLabel: { interval: 0, rotate: 20 } },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: data.map(d => d.value) }],
  };

  return (
    <div className="card">
      <div className="font-semibold mb-2">Tareas por proyecto</div>
      <EChart option={option} height={300} />
    </div>
  );
}
