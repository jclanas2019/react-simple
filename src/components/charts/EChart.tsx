import ReactECharts from 'echarts-for-react';

type Props = {
  option: any;
  height?: number | string;
  className?: string;
};

export default function EChart({ option, height = 320, className }: Props) {
  return (
    <div className={className}>
      <ReactECharts option={option} style={{ height }} notMerge lazyUpdate />
    </div>
  );
}
