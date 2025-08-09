import { useMemo } from 'react';
import { useAppStore } from '../../../store/appStore';
import { openVsDone } from '../../../utils/metrics';
import EChart from '../../charts/EChart';

export default function CompletionPie() {
  const { state } = useAppStore();
  const { open, done } = useMemo(() => openVsDone(state), [state]);

  const option = {
    tooltip: { trigger: 'item' },
    legend: { top: 'bottom' },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        avoidLabelOverlap: false,
        label: { show: false },
        data: [
          { value: open, name: 'Abiertas' },
          { value: done, name: 'Completadas' },
        ],
      },
    ],
  };

  return (
    <div className="card">
      <div className="font-semibold mb-2">Estado global</div>
      <EChart option={option} height={280} />
    </div>
  );
}
