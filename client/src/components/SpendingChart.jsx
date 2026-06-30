import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { currency } from "../api.js";

const colors = ["#00FF88", "#58A6FF", "#FFB347", "#FF4757", "#B18CFF", "#4DDDD1", "#F66BC2", "#A4F56D"];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass rounded-md px-3 py-2 text-sm shadow-xl">
      <p className="mb-1 font-mono text-xs text-vault-muted">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} style={{ color: entry.color }} className="number-font">
          {entry.name}: {currency.format(entry.value || 0)}
        </p>
      ))}
    </div>
  );
}

export function SpendingBarChart({ data }) {
  return (
    <section className="panel p-5">
      <p className="panel-title mb-2">Six month rail</p>
      <h2 className="mb-5 font-display text-xl font-bold">Monthly Flow</h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "#7D8590", fontFamily: "DM Mono", fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: "#7D8590", fontFamily: "DM Mono", fontSize: 11 }} width={58} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
            <Bar dataKey="spending" name="Spending" fill="#FF4757" radius={[6, 6, 0, 0]} />
            <Bar dataKey="income" name="Income" fill="#00FF88" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export function CategoryPieChart({ data }) {
  return (
    <section className="panel p-5">
      <p className="panel-title mb-2">Allocation scan</p>
      <h2 className="mb-5 font-display text-xl font-bold">Spending Mix</h2>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="category" innerRadius={60} outerRadius={90} paddingAngle={3}>
              {data.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export { colors as chartColors };
