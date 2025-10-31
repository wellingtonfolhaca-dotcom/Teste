import React from 'react';

interface ChartDataPoint {
  date: Date;
  value: number;
  label: string;
}

interface BarChartProps {
  data: ChartDataPoint[];
}

const BarChart: React.FC<BarChartProps> = ({ data }) => {
  if (data.length === 0) return null;

  const width = 500;
  const height = 300;
  const padding = 50;
  const barPadding = 10;

  const values = data.map(d => d.value);
  const maxValue = Math.max(...values);
  const barWidth = (width - padding * 2) / data.length - barPadding;

  const getY = (value: number) => {
    return height - padding - (value / maxValue) * (height - padding * 2);
  };
  
  const yAxisLabels = [];
  const numYAxisLabels = 5;
  for (let i = 0; i <= numYAxisLabels; i++) {
    const value = (maxValue / numYAxisLabels) * i;
    yAxisLabels.push({
      value: value.toLocaleString('pt-BR', { maximumFractionDigits: 1 }),
      y: getY(value)
    });
  }

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" aria-labelledby="chart-title" role="img">
      <title id="chart-title">Gráfico de barras comparativo</title>

      {/* Y-axis grid lines and labels */}
      {yAxisLabels.map(({ value, y }) => (
        <g key={y} className="text-slate-400 dark:text-slate-500">
          <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" />
          <text x={padding - 10} y={y} dy="0.32em" textAnchor="end" className="text-xs fill-current">{value}</text>
        </g>
      ))}
      
      {/* Axes lines */}
      <path d={`M ${padding} ${height - padding} H ${width - padding}`} stroke="currentColor" className="text-slate-400 dark:text-slate-500" strokeWidth="1" fill="none" />

      {/* Bars and X-axis labels */}
      {data.map((d, i) => {
        const x = padding + i * (barWidth + barPadding);
        const y = getY(d.value);
        const barHeight = height - padding - y;
        return (
          <g key={i} className="group">
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              fill="#3b82f6"
              className="transition-opacity group-hover:opacity-80"
            />
            <text x={x + barWidth / 2} y={height - padding + 20} textAnchor="middle" className="text-xs fill-slate-500 dark:fill-slate-400">{d.date.toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' })}</text>
            <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" className="text-xs font-semibold fill-slate-700 dark:fill-slate-200 opacity-0 group-hover:opacity-100 transition-opacity">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

export default BarChart;
