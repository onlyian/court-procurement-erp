"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface StockBarChartData {
  name: string;
  fullName: string;
  available: number;
  total: number;
  threshold: number;
  unit: string;
}

interface Props {
  data: StockBarChartData[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const item = payload[0]?.payload;
    return (
      <div className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 shadow-xl text-xs">
        <p className="font-semibold text-white mb-2">{item?.fullName ?? label}</p>
        {payload.map((entry: any) => (
          <div key={entry.dataKey} className="flex items-center gap-2 mt-1">
            <div
              className="h-2.5 w-2.5 rounded-sm flex-shrink-0"
              style={{ backgroundColor: entry.fill }}
            />
            <span className="text-slate-300">{entry.name}:</span>
            <span className="font-bold text-white">
              {entry.value} {item?.unit}
            </span>
          </div>
        ))}
        {item?.threshold && (
          <p className="mt-2 border-t border-slate-700 pt-2 text-amber-400">
            ⚠ Threshold: {item.threshold} {item.unit}
          </p>
        )}
      </div>
    );
  }
  return null;
};

export function StockBarChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500 text-sm">
        No inventory data to display.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        margin={{ top: 5, right: 10, left: -10, bottom: 60 }}
        barCategoryGap="30%"
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#1e293b"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={{ fill: "#94a3b8", fontSize: 10 }}
          angle={-40}
          textAnchor="end"
          interval={0}
          axisLine={{ stroke: "#1e293b" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#94a3b8", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(255,255,255,0.04)" }} />
        <Legend
          wrapperStyle={{ paddingTop: "16px", fontSize: "12px", color: "#94a3b8" }}
        />
        <Bar
          dataKey="total"
          name="Total Stock"
          fill="#1e40af"
          radius={[3, 3, 0, 0]}
          opacity={0.6}
        />
        <Bar
          dataKey="available"
          name="Available Stock"
          fill="#f59e0b"
          radius={[3, 3, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
