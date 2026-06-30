import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api, currency, formatDate } from "../api.js";
import EmptyState from "../components/EmptyState.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";

const pageSize = 25;

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(search);
      setPage(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    api.get("/transactions/by-category?days=365").then(setCategories).catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const params = new URLSearchParams({ limit: pageSize, offset: page * pageSize });
        if (debounced) params.set("search", debounced);
        if (category) params.set("category", category);
        const response = await api.get(`/transactions?${params}`);
        setTransactions(response.transactions);
        setTotal(response.total);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [page, debounced, category]);

  const pageCount = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [total]);

  if (error) return <EmptyState icon={Search} title="Transactions unavailable">{error}</EmptyState>;

  return (
    <div className="animate-fade-in space-y-5">
      <div className="panel flex flex-col justify-between gap-4 p-5 md:flex-row md:items-end">
        <div>
          <p className="panel-title text-vault-accent">Ledger</p>
          <h1 className="font-display text-3xl font-extrabold md:text-5xl">Transactions</h1>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-vault-muted" size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search merchant"
              className="h-11 w-full rounded-md border border-vault-border bg-vault-surface pl-10 pr-3 text-sm outline-none focus:border-vault-accent sm:w-72"
            />
          </label>
          <select value={category} onChange={(event) => { setCategory(event.target.value); setPage(0); }} className="h-11 rounded-md border border-vault-border bg-vault-surface px-3 text-sm outline-none focus:border-vault-accent">
            <option value="">All categories</option>
            {categories.map((item) => <option key={item.category} value={item.category}>{item.category}</option>)}
          </select>
        </div>
      </div>
      <section className="panel overflow-hidden">
        {loading ? <LoadingSpinner label="Loading transactions..." /> : transactions.length === 0 ? (
          <EmptyState icon={Search} title="No transactions found">Adjust your filters or connect a Plaid sandbox account.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="font-mono text-xs uppercase text-vault-muted">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Merchant</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Account</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border">
                {transactions.map((transaction) => (
                  <tr key={transaction.transaction_id}>
                    <td className="px-5 py-4 font-mono text-xs text-vault-muted">{formatDate(transaction.date)}</td>
                    <td className="px-5 py-4">
                      <div className="font-semibold">{transaction.merchant_name || transaction.name}</div>
                      {transaction.pending ? <span className="mt-1 inline-flex rounded-full border border-vault-gold/40 px-2 py-0.5 text-[10px] uppercase text-vault-gold">Pending</span> : null}
                    </td>
                    <td className="px-5 py-4"><span className="rounded-full bg-white/[0.04] px-2.5 py-1 text-xs text-vault-muted">{transaction.category || "Other"}</span></td>
                    <td className="px-5 py-4 text-vault-muted">{transaction.account_name}</td>
                    <td className={`number-font px-5 py-4 text-right font-bold ${transaction.amount > 0 ? "negative" : "positive"}`}>{currency.format(Math.abs(transaction.amount))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <div className="flex items-center justify-between">
        <p className="font-mono text-xs text-vault-muted">Page {page + 1} of {pageCount} · {total} transactions</p>
        <div className="flex gap-2">
          <button aria-label="Previous page" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))} className="rounded-md border border-vault-border p-2 text-vault-muted transition hover:text-vault-text disabled:opacity-40"><ChevronLeft size={18} /></button>
          <button aria-label="Next page" disabled={page + 1 >= pageCount} onClick={() => setPage((p) => p + 1)} className="rounded-md border border-vault-border p-2 text-vault-muted transition hover:text-vault-text disabled:opacity-40"><ChevronRight size={18} /></button>
        </div>
      </div>
    </div>
  );
}
