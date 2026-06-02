import {
  BarChart, Bar,
  LineChart, Line,
  AreaChart, Area,
  ScatterChart, Scatter,
  PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import type { Visualization } from "../types";

const COLORS = ["#6366f1", "#22d3ee", "#f59e0b", "#ef4444", "#22c55e", "#a855f7", "#ec4899", "#14b8a6"];

interface Props {
  viz: Visualization;
  data: Record<string, unknown>[];
}

const axisStyle = { fill: "#94a3b8", fontSize: 11 };
const gridStyle = { stroke: "#1e293b" };
const tooltipStyle = { background: "#0f172a", border: "1px solid #334155", borderRadius: 8 };

export default function ChartRenderer({ viz, data }: Props) {
  if (!data || data.length === 0) {
    return (
      <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center", color: "#475569" }}>
        Données insuffisantes pour ce graphique
      </div>
    );
  }

  const { chart_type, x_column, y_column } = viz;

  const common = {
    margin: { top: 10, right: 16, left: 0, bottom: 40 },
  };

  const xAxis = (
    <XAxis
      dataKey={x_column}
      tick={axisStyle}
      tickLine={false}
      axisLine={{ stroke: "#334155" }}
      angle={-30}
      textAnchor="end"
      interval="preserveStartEnd"
    />
  );
  const yAxis = (
    <YAxis
      tick={axisStyle}
      tickLine={false}
      axisLine={false}
      width={60}
    />
  );
  const grid = <CartesianGrid strokeDasharray="3 3" {...gridStyle} />;
  const tip = <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#e2e8f0" }} />;
  const leg = <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />;

  if (chart_type === "pie") {
    const pieData = data as { name: string; value: number }[];
    return (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label={({ name, percent }) => `${String(name).slice(0, 12)} ${(percent * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {pieData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          {tip}
          {leg}
        </PieChart>
      </ResponsiveContainer>
    );
  }

  if (chart_type === "scatter") {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart {...common}>
          {grid}
          <XAxis dataKey={x_column} name={x_column} tick={axisStyle} tickLine={false} axisLine={{ stroke: "#334155" }} type="number" />
          <YAxis dataKey={y_column} name={y_column} tick={axisStyle} tickLine={false} axisLine={false} width={60} />
          {tip}
          <Scatter data={data} fill={COLORS[0]} opacity={0.8} />
        </ScatterChart>
      </ResponsiveContainer>
    );
  }

  if (chart_type === "line") {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data} {...common}>
          {grid}
          {xAxis}
          {yAxis}
          {tip}
          {leg}
          <Line type="monotone" dataKey={y_column} stroke={COLORS[0]} strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (chart_type === "area") {
    return (
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} {...common}>
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={COLORS[0]} stopOpacity={0.3} />
              <stop offset="95%" stopColor={COLORS[0]} stopOpacity={0} />
            </linearGradient>
          </defs>
          {grid}
          {xAxis}
          {yAxis}
          {tip}
          {leg}
          <Area type="monotone" dataKey={y_column} stroke={COLORS[0]} fill="url(#areaGrad)" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  // Default: bar
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} {...common}>
        {grid}
        {xAxis}
        {yAxis}
        {tip}
        {leg}
        <Bar dataKey={y_column} fill={COLORS[0]} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
