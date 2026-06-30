import { AlertTriangle, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { api, currency, formatDate } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";

const periods = [7, 30, 90];

export default function AIInsights() {
  const [days, setDays] = useState(30);
  const [recap, setRecap] = useState(null);
  const [anomalies, setAnomalies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    try {
      setLoading(true);
      setError("");
      const [insights, anomalyRows] = await Promise.all([
        api.get(`/insights/spending-recap?days=${days}`),
        api.get("/insights/anomalies")
      ]);
      setRecap(insights);
      setAnomalies(anomalyRows);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [days]);

  if (error) return <EmptyState icon={Sparkles} title="Insights unavailable">{error}</EmptyState>;

  const maxCategory = Math.max(...(recap?.categories || []).map((item) => item.total), 1);

  return (
    <div className="animate-fade-in space-y-5">
      <div className="panel flex flex-col justify-between gap-4 p-5 md:flex-row md:items-end">
        <div>
          <p className="panel-title text-vault-accent">OpenAI Intelligence</p>
          <h1 className="font-display text-3xl font-extrabold md:text-5xl">AI Insights</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {periods.map((period) => (
            <button key={period} onClick={() => setDays(period)} className={`rounded-md border px-4 py-2 text-sm font-semibold transition ${days === period ? "border-vault-accent bg-vault-accent/10 text-vault-accent" : "border-vault-border text-vault-muted hover:text-vault-text"}`}>
              {period}D
            </button>
          ))}
          <button aria-label="Regenerate insights" onClick={load} className="rounded-md border border-vault-border p-2.5 text-vault-muted transition hover:text-vault-text">
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>
      {loading && !recap ? <LoadingSpinner label="Asking VAULT..." /> : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="panel p-5"><p className="panel-title">Total Spent</p><div className="number-font mt-2 text-2xl font-bold text-vault-red">{currency.format(recap.summary?.total_spent || 0)}</div></div>
            <div className="panel p-5"><p className="panel-title">Total Income</p><div className="number-font mt-2 text-2xl font-bold text-vault-accent">{currency.format(recap.summary?.total_income || 0)}</div></div>
            <div className="panel p-5"><p className="panel-title">Transactions</p><div className="number-font mt-2 text-2xl font-bold text-vault-blue">{recap.summary?.expense_count || 0}</div></div>
          </div>
          <section className="border border-vault-accent/25 bg-vault-accent/5 p-6">
            <div className="mb-4 flex items-center gap-3">
              <Sparkles className="text-vault-accent" size={22} />
              <div>
                <h2 className="font-display text-xl font-bold">VAULT Recap</h2>
                <p className="font-mono text-[11px] uppercase text-vault-muted">Powered by OpenAI</p>
              </div>
            </div>
            <p className="whitespace-pre-wrap text-base leading-8 text-vault-text">{recap.recap}</p>
          </section>
          <div className="grid gap-6 xl:grid-cols-2">
            <section className="panel p-5">
              <p className="panel-title mb-2">Spend pressure</p>
              <h2 className="mb-5 font-display text-xl font-bold">Category Velocity</h2>
              <div className="space-y-4">
                {(recap.categories || []).map((category) => (
                  <div key={category.category}>
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span>{category.category}</span>
                      <span className="number-font text-vault-muted">{currency.format(category.total)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.05]">
                      <div className="h-full rounded-full bg-vault-accent" style={{ width: `${(category.total / maxCategory) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </section>
            <section className="border border-vault-gold/25 bg-vault-gold/5 p-5">
              <div className="mb-5 flex items-center gap-2">
                <AlertTriangle className="text-vault-gold" size={20} />
                <h2 className="font-display text-xl font-bold">Anomalies</h2>
              </div>
              {!anomalies.length ? <p className="text-sm text-vault-muted">No unusual spending spikes detected in the last 90 days.</p> : (
                <div className="space-y-3">
                  {anomalies.map((item) => (
                    <div key={item.transaction_id} className="rounded-md bg-vault-bg/60 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="font-semibold">{item.merchant_name || item.name}</div>
                          <div className="text-sm text-vault-muted">{formatDate(item.date)} · {item.category}</div>
                        </div>
                        <div className="number-font text-right font-bold text-vault-gold">{currency.format(item.amount)}</div>
                      </div>
                      <div className="mt-2 text-sm text-vault-muted"><strong className="text-vault-gold">{item.multiple}x</strong> your average</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
