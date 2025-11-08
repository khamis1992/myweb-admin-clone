import React from 'react';

interface BarChartData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarChartData[];
  height?: number;
  barColor?: string;
  showValues?: boolean;
  valuePrefix?: string;
  className?: string;
}

export function BarChart({
  data,
  height = 200,
  barColor = '#3b82f6',
  showValues = true,
  valuePrefix = '',
  className = '',
}: BarChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className={`flex items-center justify-center ${className}`} style={{ height }}>
        <p className="text-sm text-muted-foreground">No data available</p>
      </div>
    );
  }

  const maxValue = Math.max(...data.map(d => d.value), 1);
  const barWidth = 100 / data.length;
  const padding = 10; // Percentage padding between bars
  
  // Y-axis configuration
  const yAxisSteps = 4; // Number of horizontal grid lines
  const yAxisWidth = 60; // Width reserved for Y-axis labels

  return (
    <div className={`w-full ${className}`}>
      <div className="relative flex" style={{ height }}>
        {/* Y-axis labels */}
        <div className="flex flex-col justify-between" style={{ width: yAxisWidth, paddingRight: '10px', paddingBottom: '30px', paddingTop: '10px' }}>
          {Array.from({ length: yAxisSteps + 1 }).map((_, i) => {
            const value = maxValue - (maxValue / yAxisSteps) * i;
            return (
              <div key={i} className="text-xs text-gray-600 text-right">
                {valuePrefix}{Math.round(value).toLocaleString()}
              </div>
            );
          })}
        </div>
        
        {/* Chart area */}
        <div className="relative flex-1">
          <svg width="100%" height="100%" className="overflow-visible">
            {/* Horizontal grid lines */}
            {Array.from({ length: yAxisSteps + 1 }).map((_, i) => {
              const y = (height - 40) * (i / yAxisSteps) + 10;
              return (
                <line
                  key={`grid-${i}`}
                  x1="0"
                  y1={y}
                  x2="100%"
                  y2={y}
                  stroke="#e5e7eb"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              );
            })}
            
            {/* Bars */}
            {data.map((item, index) => {
              const barHeight = (item.value / maxValue) * (height - 40); // Reserve 40px for labels
              const x = (index * barWidth) + (padding / 2);
              const barWidthPercent = barWidth - padding;
              const y = height - barHeight - 30; // Reserve 30px for x-axis labels

              return (
                <g key={index}>
                  {/* Bar */}
                  <rect
                    x={`${x}%`}
                    y={y}
                    width={`${barWidthPercent}%`}
                    height={barHeight}
                    fill={item.color || barColor}
                    rx="4"
                    className="transition-all duration-300 hover:opacity-80"
                  />
                  
                  {/* Value label on top of bar */}
                  {showValues && item.value > 0 && (
                    <text
                      x={`${x + barWidthPercent / 2}%`}
                      y={y - 5}
                      textAnchor="middle"
                      className="text-xs font-semibold fill-gray-700"
                    >
                      {valuePrefix}{item.value.toLocaleString()}
                    </text>
                  )}
                  
                  {/* X-axis label */}
                  <text
                    x={`${x + barWidthPercent / 2}%`}
                    y={height - 10}
                    textAnchor="middle"
                    className="text-xs fill-gray-600"
                  >
                    {item.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
