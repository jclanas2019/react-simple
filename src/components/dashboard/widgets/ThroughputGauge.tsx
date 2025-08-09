import { useMemo } from 'react';
import { useAppStore } from '../../../store/appStore';
import { throughputThisWeek } from '../../../utils/metrics';
import EChart from '../../charts/EChart';

export default function ThroughputGauge({ target = 10 }: { target?: number }) {
  const { state } = useAppStore();
  const completed = useMemo(() => throughputThisWeek(state), [state]);

  const ratio = Math.min(100, Math.round((completed / target) * 100));

  const option = {
    series: [
      {
        type: 'gauge',
        min: 0, max: 100,
        progress: { show: true },
        detail: { valueAnimation: true, formatter: '{value}%' },
        data: [{ value: ratio, name: 'Meta semanal' }],
      },
    ],
  };

  return (
    <div className="card">
      <div className="font-semibold mb-2">Throughput (últimos 7 días)</div>
      <div className="text-xs text-gray-500 mb-2">Completadas: {completed} / Meta: {target}</div>
      <EChart option={option} height={260} />
    </div>
  );
}
