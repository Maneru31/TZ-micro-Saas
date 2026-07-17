"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { ChartSpec } from "@/lib/types";

const CATEGORICAL_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--chart-6)",
  "var(--chart-7)",
];
const OTHER_COLOR = "var(--chart-other)";
const OTHER_LABEL = "Остальное";

function sliceColor(label: string, index: number): string {
  if (label === OTHER_LABEL) return OTHER_COLOR;
  return CATEGORICAL_COLORS[index % CATEGORICAL_COLORS.length];
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: { label: string; value: number } }[];
}) {
  if (!active || !payload?.length) return null;
  const { label, value } = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-md">
      <p className="font-semibold text-popover-foreground tabular-nums">
        {value.toLocaleString("ru-RU")}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

export function ChartCard({ chart }: { chart: ChartSpec }) {
  return (
    <Card className="border-white/20 bg-white/60 shadow-lg backdrop-blur-md dark:border-white/10 dark:bg-white/5">
      <CardHeader>
        <CardTitle className="text-base font-medium">{chart.title}</CardTitle>
      </CardHeader>
      <CardContent className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          {chart.chartType === "pie" ? (
            <PieChart>
              <Pie
                data={chart.data}
                dataKey="value"
                nameKey="label"
                innerRadius="55%"
                outerRadius="85%"
                paddingAngle={2}
                strokeWidth={2}
                stroke="var(--card)"
              >
                {chart.data.map((entry, index) => (
                  <Cell key={entry.label} fill={sliceColor(entry.label, index)} />
                ))}
              </Pie>
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => (
                  <span className="text-xs text-muted-foreground">{value}</span>
                )}
              />
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          ) : chart.chartType === "line" ? (
            <LineChart data={chart.data}>
              <CartesianGrid
                vertical={false}
                stroke="var(--chart-grid)"
                strokeDasharray="0"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={{ stroke: "var(--chart-axis)" }}
                tick={{ fill: "var(--chart-muted)", fontSize: 12 }}
                minTickGap={24}
              />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--chart-axis)" }} />
              <Line
                type="monotone"
                dataKey="value"
                stroke="var(--chart-1)"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: "var(--card)", strokeWidth: 2 }}
              />
            </LineChart>
          ) : (
            <BarChart data={chart.data}>
              <CartesianGrid
                vertical={false}
                stroke="var(--chart-grid)"
                strokeDasharray="0"
              />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={{ stroke: "var(--chart-axis)" }}
                tick={{ fill: "var(--chart-muted)", fontSize: 12 }}
                interval={0}
                angle={chart.data.length > 5 ? -20 : 0}
                textAnchor={chart.data.length > 5 ? "end" : "middle"}
                height={chart.data.length > 5 ? 50 : 30}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ fill: "var(--accent)" }}
              />
              <Bar dataKey="value" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
