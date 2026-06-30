import { BriefcaseBusiness } from "lucide-react";
import { useEffect, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { api, currency } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { chartColors } from "../components/SpendingChart.jsx";

export default function Investments() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/investments").then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <EmptyState icon={BriefcaseBusiness} title="Investments unavailable">{error}</EmptyState>;
  if (!data) return <LoadingSpinner label="Loading portfolio..." />;
  if (!data.holdings.length) return <EmptyState icon={BriefcaseBusiness} title="No holdings yet">Connect a Plaid sandbox investment account to see portfolio allocation and holdings.</EmptyState>;

  return (
    <div className="animate-fade-in space-y-5">
      <div className="panel p-5">
        <p className="panel-title text-vault-accent">Portfolio</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold md:text-5xl">{currency.format(data.totalValue)}</h1>
      </div>
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="panel p-5">
          <p className="panel-title mb-2">Risk surface</p>
          <h2 className="mb-5 font-display text-xl font-bold">Allocation</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.allocation} dataKey="value" nameKey="type" innerRadius={70} outerRadius={110} paddingAngle={3}>
                  {data.allocation.map((_, index) => <Cell key={index} fill={chartColors[index % chartColors.length]} />)}
                </Pie>
                <Tooltip formatter={(value) => currency.format(value)} contentStyle={{ background: "#0D1117", border: "1px solid #1C2333", borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {data.allocation.map((item, index) => (
              <div key={item.type} className="flex items-center justify-between rounded-md bg-white/[0.03] px-3 py-2 text-sm">
                <span className="capitalize"><span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }} />{item.type}</span>
                <span className="number-font text-vault-muted">{item.percentage.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <div className="border-b border-vault-border p-5">
            <p className="panel-title mb-2">Position book</p>
            <h2 className="font-display text-xl font-bold">Holdings</h2>
          </div>
          <div className="divide-y divide-vault-border">
            {data.holdings.map((holding) => (
              <div key={`${holding.account_id}-${holding.security_id}`} className="flex items-center justify-between gap-4 p-5">
                <div className="min-w-0">
                  <div className="font-mono text-sm font-bold text-vault-accent">{holding.ticker_symbol || "----"}</div>
                  <div className="truncate font-semibold">{holding.name}</div>
                  <div className="text-sm text-vault-muted">{holding.account_name} · {Number(holding.quantity || 0).toFixed(4)} shares</div>
                </div>
                <div className="number-font text-right text-lg font-bold">{currency.format(holding.totalValue || 0)}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
