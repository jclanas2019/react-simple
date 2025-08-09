import ReactECharts from 'echarts-for-react';

export default function EChart({ option, height = 320 }: { option: any; height?: number }) {
  return <ReactECharts option={option} style={{ height }} notMerge lazyUpdate />;
}
