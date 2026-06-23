"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DepartmentPieChartData {
  department: string;
  value: number;
}

interface Props {
  data: DepartmentPieChartData[];
}

const COLORS = [
  "#3b82f6", // blue-500
  "#10b981", // emerald-500
  "#f59e0b", // amber-500
  "#ef4444", // red-500
  "#8b5cf6", // violet-500
  "#ec4899", // pink-500
  "#14b8a6", // teal-500
  "#64748b", // slate-500
];

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 shadow-xl text-xs">
        <div className="flex items-center gap-2">
          <div
            className="h-3 w-3 rounded-sm flex-shrink-0"
            style={{ backgroundColor: item.payload.fill }}
          />
          <span className="font-semibold text-white">{item.name}</span>
        </div>
        <p className="mt-2 text-slate-300 ml-5">
          Items Allocated: <span className="font-bold text-white">{item.value}</span>
        </p>
      </div>
    );
  }
  return null;
};

export function DepartmentPieChart({ data }: Props) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500 text-sm">
        No utilization data available.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart margin={{ top: 10, right: 10, bottom: 20, left: 10 }}>
        <Pie
          data={data}
          cx="50%"
          cy="45%"
          innerRadius={70}
          outerRadius={100}
          paddingAngle={2}
          dataKey="value"
          nameKey="department"
          stroke="none"
        >
          {data.map((_, index) => (
            <Cell
              key={`cell-${index}`}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          verticalAlign="bottom"
          height={36}
          iconType="circle"
          wrapperStyle={{ fontSize: "11px", color: "#94a3b8" }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
