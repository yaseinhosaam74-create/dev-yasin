"use client";

import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const visitorData = [
  { name: "Nov 23", visitors: 1042 },
  { name: "Nov 24", visitors: 1298 },
  { name: "Nov 25", visitors: 1214 },
  { name: "Nov 26", visitors: 1567 },
  { name: "Nov 27", visitors: 1829 },
  { name: "Nov 28", visitors: 1186 },
  { name: "Nov 29", visitors: 894 },
];

const projectViewData = [
  { name: "Portfolio", views: 2840 },
  { name: "Atlas UI", views: 1960 },
  { name: "North Star", views: 1510 },
  { name: "Forma Kit", views: 1275 },
  { name: "Orbit CMS", views: 1040 },
];

const chartMotion = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: 0.2 },
};

const axisProps = {
  stroke: "#111111",
  tick: { fill: "#111111", fontSize: 12 },
  axisLine: { stroke: "#111111", strokeOpacity: 0.3 },
  tickLine: { stroke: "#111111", strokeOpacity: 0.2 },
} as const;

const tooltipProps = {
  contentStyle: {
    background: "#FFFFFF",
    border: "1px solid rgba(17,17,17,0.12)",
    borderRadius: "12px",
    boxShadow: "0 12px 30px rgba(17,17,17,0.12)",
    color: "#111111",
    fontSize: "12px",
  },
  labelStyle: { color: "#111111", fontWeight: 600 },
  itemStyle: { color: "#FF4D4D" },
} as const;

export default function AdminAnalytics() {
  return (
    <div className="space-y-6">
      <div className="border-l-2 border-brand-accent pl-4">
        <p className="text-[10px] font-semibold tracking-[0.3em] text-brand-accent uppercase">
          Insights
        </p>
        <h2 className="mt-1 font-syne text-2xl font-bold tracking-tight text-light-text uppercase">
          Analytics
        </h2>
        <p className="mt-1 text-sm text-light-muted">
          Realistic mock performance data for portfolio visitors and project
          engagement.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          {...chartMotion}
          className="rounded-2xl border border-light-text/10 bg-light-surface p-5 shadow-[0_0_30px_rgba(255,77,77,0.1)] sm:p-6"
        >
          <h3 className="font-syne text-lg font-bold tracking-tight text-light-text uppercase">
            Visitors over time
          </h3>
          <p className="mt-1 text-xs text-light-muted">
            Last 7 days of portfolio traffic
          </p>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={visitorData}
                margin={{ top: 8, right: 8, bottom: 0, left: -18 }}
              >
                <defs>
                  <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF4D4D" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#FF4D4D" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#111111"
                  strokeOpacity={0.08}
                  vertical={false}
                />
                <XAxis dataKey="name" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip {...tooltipProps} />
                <Area
                  type="monotone"
                  dataKey="visitors"
                  stroke="#FF4D4D"
                  strokeWidth={2}
                  fill="url(#colorUv)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          {...chartMotion}
          className="rounded-2xl border border-light-text/10 bg-light-surface p-5 shadow-[0_0_30px_rgba(255,77,77,0.1)] sm:p-6"
        >
          <h3 className="font-syne text-lg font-bold tracking-tight text-light-text uppercase">
            Project Views
          </h3>
          <p className="mt-1 text-xs text-light-muted">
            Views across the top 5 portfolio projects
          </p>
          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={projectViewData}
                margin={{ top: 8, right: 8, bottom: 0, left: -18 }}
              >
                <CartesianGrid
                  stroke="#111111"
                  strokeOpacity={0.08}
                  vertical={false}
                />
                <XAxis dataKey="name" {...axisProps} />
                <YAxis {...axisProps} />
                <Tooltip
                  {...tooltipProps}
                  cursor={{ fill: "#111111", fillOpacity: 0.04 }}
                />
                <Bar dataKey="views" fill="#FF4D4D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
