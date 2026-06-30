import { Landmark, LineChart, PiggyBank, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { api, currency } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import MetricCard from "../components/MetricCard.jsx";
import PlaidLink from "../components/PlaidLink.jsx";
import { CategoryPieChart, SpendingBarChart } from "../components/SpendingChart.jsx";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [accounts, summary, categories, trend] = await Promise.all([
          api.get("/accounts"),
          api.get("/transactions/summary?days=30"),
          api.get("/transactions/by-category?days=30"),
          api.get("/transactions/monthly-trend")
        ]);
        setData({ accounts, summary, categories, trend });
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  if (error) return <EmptyState icon={Wallet} title="Dashboard unavailable">{error}</EmptyState>;
  if (!data) return <LoadingSpinner label="Loading dashboard..." />;

  const accountSummary = data.accounts || {};
  const accounts = accountSummary.accounts || [];
  if (!accounts.length) {
    return (
      <div className="animate-fade-in space-y-5">
        <section className="panel grid min-h-[520px] gap-8 p-6 lg:grid-cols-[1.1fr_0.9fr] lg:p-10">
          <div className="flex flex-col justify-between">
            <div>
              <p className="panel-title text-vault-accent">Awaiting encrypted feed</p>
              <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold leading-tight md:text-6xl">
                Connect your first account.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-vault-muted">
                VAULT is ready to sync sandbox balances, transactions, holdings, anomaly scans, and AI recaps into one live command surface.
              </p>
            </div>
            <div className="mt-10 grid gap-3 sm:max-w-sm">
              <PlaidLink showLabel />
            </div>
          </div>
          <div className="grid content-between border border-vault-border bg-vault-bg/70 p-5">
            <div className="flex items-center justify-between border-b border-vault-border pb-4">
              <div>
                <p className="panel-title">Connection station</p>
                <p className="mt-1 font-mono text-sm text-vault-text">PLAID / SANDBOX</p>
              </div>
              <Wallet className="text-vault-accent" size={34} aria-hidden="true" />
            </div>
            <div className="my-8 space-y-3">
              {["Token exchange", "Account sync", "Transaction cursor", "OpenAI recap"].map((label, index) => (
                <div key={label} className="flex items-center justify-between border border-vault-border bg-vault-surface px-4 py-3">
                  <span className="font-mono text-xs uppercase text-vault-muted">{label}</span>
                  <span className={`h-2 w-2 ${index === 0 ? "bg-vault-accent" : "bg-vault-border"}`} />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 border border-vault-border text-center font-mono text-[10px] uppercase text-vault-muted">
              <div className="border-r border-vault-border px-2 py-3"><span className="block text-vault-accent">0</span> Accounts</div>
              <div className="border-r border-vault-border px-2 py-3"><span className="block text-vault-blue">0</span> Holdings</div>
              <div className="px-2 py-3"><span className="block text-vault-gold">0</span> Alerts</div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div className="panel flex flex-col justify-between gap-4 p-5 md:flex-row md:items-end">
        <div>
          <p className="panel-title text-vault-accent">Command Center</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold md:text-5xl">Financial cockpit</h1>
        </div>
        <div className="grid grid-cols-3 border border-vault-border text-center font-mono text-[10px] uppercase text-vault-muted">
          <div className="border-r border-vault-border px-4 py-3"><span className="block text-vault-accent">Live</span> Sandbox</div>
          <div className="border-r border-vault-border px-4 py-3"><span className="block text-vault-blue">AI</span> Recap</div>
          <div className="px-4 py-3"><span className="block text-vault-gold">WAL</span> SQLite</div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Net Worth" value={currency.format(accountSummary.netWorth || 0)} subtext="Assets minus liabilities" icon={PiggyBank} color="accent" />
        <MetricCard label="Total Assets" value={currency.format(accountSummary.totalAssets || 0)} subtext="Deposits and investments" icon={LineChart} color="blue" />
        <MetricCard label="Monthly Spend" value={currency.format(data.summary.total_spent)} subtext="Last 30 days" icon={Wallet} color="red" />
        <MetricCard label="Liabilities" value={currency.format(accountSummary.totalLiabilities || 0)} subtext="Credit and loans" icon={Landmark} color="gold" />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <SpendingBarChart data={data.trend} />
        <CategoryPieChart data={data.categories} />
      </div>
      <section className="panel overflow-hidden">
        <div className="border-b border-vault-border p-5">
          <p className="panel-title mb-2">Institution mesh</p>
          <h2 className="font-display text-xl font-bold">Accounts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="font-mono text-xs uppercase text-vault-muted">
              <tr>
                <th className="px-5 py-3">Institution</th>
                <th className="px-5 py-3">Account</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Mask</th>
                <th className="px-5 py-3 text-right">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vault-border">
              {accounts.map((account) => (
                <tr key={account.account_id}>
                  <td className="px-5 py-4 text-vault-muted">{account.institution_name}</td>
                  <td className="px-5 py-4 font-semibold">{account.name}</td>
                  <td className="px-5 py-4 capitalize text-vault-muted">{account.type}</td>
                  <td className="px-5 py-4 font-mono text-vault-muted">{account.mask || "----"}</td>
                  <td className="number-font px-5 py-4 text-right font-bold">{currency.format(account.current_balance || 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
