'use client';

import React, { useState } from 'react';

// Common Types
export interface ChartDataPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

// -------------------------------------------------------------
// 1. LineChart Component
// -------------------------------------------------------------
export const LineChart: React.FC<{
  data: ChartDataPoint[];
  color?: string;
  height?: number;
  prefix?: string;
}> = ({ data, color = '#10b981', height = 200, prefix = '' }) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data.map((d) => d.value), 10);
  const minVal = 0;
  const padding = 40;
  const chartHeight = height - padding * 2;
  const chartWidth = 500;
  
  // Calculate points
  const points = data.map((d, index) => {
    const x = padding + (index * (chartWidth - padding * 2)) / (data.length - 1);
    const y = height - padding - ((d.value - minVal) * chartHeight) / (maxVal - minVal);
    return { x, y, label: d.label, value: d.value };
  });

  // Build SVG Path
  let pathD = '';
  if (points.length > 0) {
    pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      pathD += ` L ${points[i].x} ${points[i].y}`;
    }
  }

  // Build Area Path under line for gradient
  let areaD = '';
  if (points.length > 0) {
    areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;
  }

  return (
    <div className="relative w-full" style={{ height: `${height}px` }}>
      <svg className="w-full h-full" viewBox={`0 0 ${chartWidth} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid Lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = padding + ratio * chartHeight;
          const val = Math.round(maxVal - ratio * (maxVal - minVal));
          return (
            <g key={i}>
              <line
                x1={padding}
                y1={y}
                x2={chartWidth - padding}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="4 4"
              />
              <text x={padding - 8} y={y + 4} fill="#64748b" fontSize="8" textAnchor="end">
                {prefix}
                {val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val}
              </text>
            </g>
          );
        })}

        {/* Y Axis Line */}
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="rgba(255,255,255,0.1)" />

        {/* X Axis Labels */}
        {points.map((p, i) => (
          <text
            key={i}
            x={p.x}
            y={height - padding + 18}
            fill="#64748b"
            fontSize="8"
            textAnchor="middle"
            transform={`rotate(0, ${p.x}, ${height - padding + 18})`}
          >
            {p.label}
          </text>
        ))}

        {/* Gradient Area under curve */}
        {areaD && <path d={areaD} fill="url(#chartGradient)" />}

        {/* Smooth Curve Line */}
        {pathD && <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />}

        {/* Data Nodes & Interaction points */}
        {points.map((p, i) => (
          <g key={i}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoverIndex === i ? 6 : 4}
              fill="#0f172a"
              stroke={color}
              strokeWidth="2"
              className="cursor-pointer transition-all duration-150"
              onMouseEnter={() => setHoverIndex(i)}
              onMouseLeave={() => setHoverIndex(null)}
            />
            {hoverIndex === i && (
              <line
                x1={p.x}
                y1={padding}
                x2={p.x}
                y2={height - padding}
                stroke="rgba(255,255,255,0.2)"
                strokeDasharray="2 2"
              />
            )}
          </g>
        ))}
      </svg>

      {/* Dynamic Tooltip Overlay */}
      {hoverIndex !== null && points[hoverIndex] && (
        <div
          className="absolute z-10 p-2 rounded-lg bg-slate-900 border border-slate-800 shadow-xl pointer-events-none text-[10px]"
          style={{
            left: `${(points[hoverIndex].x / chartWidth) * 90}%`,
            top: `${(points[hoverIndex].y / height) * 70}%`
          }}
        >
          <p className="font-semibold text-slate-400">{points[hoverIndex].label}</p>
          <p className="text-slate-100 font-bold mt-0.5">
            {prefix}
            {points[hoverIndex].value.toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
};

// -------------------------------------------------------------
// 2. BarChart Component (Comparisons)
// -------------------------------------------------------------
export const BarChart: React.FC<{
  data: ChartDataPoint[];
  color?: string;
  height?: number;
  prefix?: string;
}> = ({ data, color = '#6366f1', height = 200, prefix = '' }) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  if (!data || data.length === 0) return null;

  const maxVal = Math.max(...data.map((d) => d.value), 10);
  const paddingLeft = 60;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 40;
  const chartHeight = height - paddingTop - paddingBottom;
  const chartWidth = 500;

  const barCount = data.length;
  const gapWidth = 15;
  const totalBarWidth = (chartWidth - paddingLeft - paddingRight - gapWidth * (barCount - 1)) / barCount;

  return (
    <div className="relative w-full" style={{ height: `${height}px` }}>
      <svg className="w-full h-full" viewBox={`0 0 ${chartWidth} ${height}`} preserveAspectRatio="none">
        {/* Horizontal Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = paddingTop + ratio * chartHeight;
          const val = Math.round(maxVal - ratio * maxVal);
          return (
            <g key={i}>
              <line
                x1={paddingLeft}
                y1={y}
                x2={chartWidth - paddingRight}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeDasharray="4 4"
              />
              <text x={paddingLeft - 8} y={y + 3} fill="#64748b" fontSize="8" textAnchor="end">
                {prefix}
                {val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val}
              </text>
            </g>
          );
        })}

        {/* X Axis Line */}
        <line
          x1={paddingLeft}
          y1={height - paddingBottom}
          x2={chartWidth - paddingRight}
          y2={height - paddingBottom}
          stroke="rgba(255,255,255,0.1)"
        />

        {/* Bars */}
        {data.map((d, i) => {
          const x = paddingLeft + i * (totalBarWidth + gapWidth);
          const barHeight = (d.value / maxVal) * chartHeight;
          const y = height - paddingBottom - barHeight;

          const isHovered = hoverIndex === i;

          return (
            <g key={i}>
              {/* Core Bar */}
              <rect
                x={x}
                y={y}
                width={totalBarWidth}
                height={Math.max(barHeight, 2)}
                rx="4"
                fill={isHovered ? '#10b981' : color}
                className="transition-all duration-200 cursor-pointer"
                onMouseEnter={() => setHoverIndex(i)}
                onMouseLeave={() => setHoverIndex(null)}
              />
              {/* Category labels */}
              <text
                x={x + totalBarWidth / 2}
                y={height - paddingBottom + 16}
                fill="#64748b"
                fontSize="8"
                textAnchor="middle"
                className="font-medium"
              >
                {d.label.length > 8 ? d.label.substring(0, 8) + '..' : d.label}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {hoverIndex !== null && data[hoverIndex] && (
        <div
          className="absolute z-10 p-2 rounded-lg bg-slate-900 border border-slate-800 shadow-xl pointer-events-none text-[10px]"
          style={{
            left: `${((paddingLeft + hoverIndex * (totalBarWidth + gapWidth)) / chartWidth) * 90}%`,
            top: `${15}%`
          }}
        >
          <p className="font-semibold text-slate-400">{data[hoverIndex].label}</p>
          <p className="text-slate-100 font-bold mt-0.5">
            {prefix}
            {data[hoverIndex].value.toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
};

// -------------------------------------------------------------
// 3. DonutChart Component (Status/Distributions)
// -------------------------------------------------------------
export const DonutChart: React.FC<{
  data: ChartDataPoint[];
  height?: number;
  colors?: string[];
}> = ({
  data,
  height = 160,
  colors = ['#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']
}) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  let accumulatedAngle = 0;

  const circles = data.map((d, i) => {
    const percentage = total > 0 ? (d.value / total) * 100 : 0;
    const strokeDash = `${percentage} ${100 - percentage}`;
    const strokeOffset = 100 - accumulatedAngle + 25; // start at top (12 o'clock)
    accumulatedAngle += percentage;

    return {
      label: d.label,
      value: d.value,
      percentage: percentage.toFixed(0),
      strokeDash,
      strokeOffset,
      color: colors[i % colors.length]
    };
  });

  return (
    <div className="flex items-center justify-between gap-6" style={{ height: `${height}px` }}>
      {/* Circle SVG */}
      <div className="w-1/2 relative flex items-center justify-center">
        <svg className="w-32 h-32" viewBox="0 0 42 42">
          <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="rgba(255,255,255,0.04)" strokeWidth="4" />
          {circles.map((c, i) => (
            <circle
              key={i}
              cx="21"
              cy="21"
              r="15.91549430918954"
              fill="transparent"
              stroke={c.color}
              strokeWidth="4.2"
              strokeDasharray={c.strokeDash}
              strokeDashoffset={c.strokeOffset}
              className="transition-all duration-300"
            />
          ))}
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total</span>
          <span className="text-sm font-bold text-slate-100">{total.toLocaleString()}</span>
        </div>
      </div>

      {/* Legend */}
      <div className="w-1/2 space-y-1.5 overflow-y-auto max-h-[140px] pr-2">
        {circles.map((c, i) => (
          <div key={i} className="flex items-center justify-between text-[10px]">
            <div className="flex items-center gap-1.5 truncate mr-2">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
              <span className="text-slate-400 font-medium truncate">{c.label}</span>
            </div>
            <span className="text-slate-200 font-bold shrink-0">
              {c.value} ({c.percentage}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 4. FunnelChart Component (Conversion Funnels)
// -------------------------------------------------------------
export const FunnelChart: React.FC<{
  data: ChartDataPoint[]; // Should contain stages e.g. Visitors -> Conversions
}> = ({ data }) => {
  if (!data || data.length === 0) return null;

  const maxVal = data[0].value; // First element is usually the largest (100%)

  return (
    <div className="space-y-3.5 p-1">
      {data.map((d, i) => {
        const percentageOfTotal = maxVal > 0 ? (d.value / maxVal) * 100 : 0;
        
        // Relative percentage compared to the previous step
        const prevVal = i > 0 ? data[i - 1].value : maxVal;
        const conversionFromPrev = prevVal > 0 ? (d.value / prevVal) * 100 : 0;

        return (
          <div key={i} className="space-y-1">
            <div className="flex justify-between items-center text-[10px]">
              <span className="font-semibold text-slate-300">{d.label}</span>
              <div className="flex gap-2">
                <span className="text-slate-200 font-bold">{d.value.toLocaleString()}</span>
                {i > 0 && (
                  <span className="text-emerald-400 font-medium font-mono">
                    ({conversionFromPrev.toFixed(0)}% step)
                  </span>
                )}
              </div>
            </div>
            <div className="w-full h-3 bg-slate-900 border border-slate-800 rounded-full overflow-hidden relative">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${percentageOfTotal}%` }}
              />
              <span className="absolute right-2 top-0.5 text-[8px] font-bold text-slate-400">
                {percentageOfTotal.toFixed(0)}% total
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
