import EChart from '../components/charts/EChart';

export default function Dashboard() {
  const option = {
    title: { text: 'Actividad (demo)', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'] },
    yAxis: { type: 'value' },
    series: [
      { name: 'Creadas', type: 'line', smooth: true, areaStyle: {}, data: [2,3,5,4,6,3,4] },
      { name: 'Completadas', type: 'line', smooth: true, areaStyle: {}, data: [1,2,2,3,4,2,3] },
    ],
  };

  return (
    <div className="p-6 space-y-4">
      {/* KPIs rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card"><div className="text-sm text-gray-500">Proyectos</div><div className="text-2xl font-semibold">1</div></div>
        <div className="card"><div className="text-sm text-gray-500">Tareas</div><div className="text-2xl font-semibold">3</div></div>
        <div className="card"><div className="text-sm text-gray-500">Abiertas</div><div className="text-2xl font-semibold">2</div></div>
        <div className="card"><div className="text-sm text-gray-500">Completadas</div><div className="text-2xl font-semibold">1</div></div>
      </div>

      {/* Chart */}
      <div className="card">
        <EChart option={option} height={360} />
      </div>
    </div>
  );
}
