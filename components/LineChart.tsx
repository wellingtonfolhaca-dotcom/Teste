import React from 'react';

interface ChartDataPoint {
  date: Date;
  value: number;
  label: string;
}

interface LineChartProps {
  data: ChartDataPoint[];
}

const LineChart: React.FC<LineChartProps> = ({ data }) => {
  if (data.length < 2) return null;

  const width = 500;
  const height = 300;
  const padding = 50;
  
  const minDate = data[0].date;
  const maxDate = data[data.length - 1].date;
  const dateRange = maxDate.getTime() - minDate.getTime();
  
  const values = data.map(d => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const valueRange = maxValue - minValue === 0 ? 1 : maxValue - minValue;

  const getX = (date: Date) => {
    // Handle case where dateRange is 0 to avoid division by zero
    if (dateRange === 0) {
        return padding + (width - padding * 2) / 2;
    }
    return padding + ((date.getTime() - minDate.getTime()) / dateRange) * (width - padding * 2);
  };

  const getY = (value: number) => {
    return height - padding - ((value - minValue) / valueRange) * (height - padding * 2);
  };
  
  const path = data.map((d, i) => {
    const x = getX(d.date);
    const y = getY(d.value);
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  const yAxisLabels = [];
  const numYAxisLabels = 5;
  for (let i = 0; i < numYAxisLabels; i++) {
    const value = minValue + (valueRange / (numYAxisLabels - 1)) * i;
    yAxisLabels.push({
      value: value.toLocaleString('pt-BR', { maximumFractionDigits: 1 }),
      y: getY(value)
    });
  }
  
  const xAxisLabels = data.map(d => ({
    label: d.date.toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' }),
    x: getX(d.date)
  }));

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" aria-labelledby="chart-title" role="img">
      <title id="chart-title">Gráfico de evolução do resultado</title>
      
      {/* Y-axis grid lines and labels */}
      {yAxisLabels.map(({ value, y }) => (
        <g key={y} className="text-slate-400">
          <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" />
          <text x={padding - 10} y={y} dy="0.32em" textAnchor="end" className="text-xs fill-current">{value}</text>
        </g>
      ))}

      {/* X-axis labels */}
      {xAxisLabels.map(({ label, x }, i) => (
         <text key={i} x={x} y={height - padding + 20} textAnchor="middle" className="text-xs fill-slate-500">{label}</text>
      ))}

      {/* Axes lines */}
      <path d={`M ${padding} ${height - padding} H ${width - padding}`} stroke="#94a3b8" strokeWidth="1" fill="none" />
      <path d={`M ${padding} ${padding} V ${height - padding}`} stroke="#94a3b8" strokeWidth="1" fill="none" />

      {/* Line path */}
      <path d={path} stroke="#3b82f6" strokeWidth="2" fill="none" strokeLinejoin="round" strokeLinecap="round" />

      {/* Data points and tooltips */}
      {data.map((d, i) => {
        const x = getX(d.date);
        const y = getY(d.value);
        const tooltipX = x - 50;
        const tooltipY = y - 55;

        return (
            <g key={i} className="group">
              <circle cx={x} cy={y} r="4" fill="#3b82f6" stroke="white" strokeWidth="2" className="cursor-pointer group-hover:r-6 transition-all" />
              {/* Tooltip */}
              <g className="opacity-0 group-hover:opacity-100 transition-opacity" style={{ pointerEvents: 'none' }}>
                <rect x={tooltipX} y={tooltipY} width="100" height="40" rx="6" fill="rgba(15, 23, 42, 0.9)" />
                <text x={x} y={tooltipY + 16} textAnchor="middle" fill="#f1f5f9" className="text-sm font-bold">{d.label}</text>
                <text x={x} y={tooltipY + 31} textAnchor="middle" fill="#94a3b8" className="text-xs">{d.date.toLocaleDateString('pt-BR')}</text>
              </g>
            </g>
        )
      })}
    </svg>
  );
};

export default LineChart;