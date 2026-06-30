import { Link2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { usePlaidLink } from "react-plaid-link";
import { api } from "../api.js";

function PlaidLauncher({ token, onSuccess, onExit }) {
  const { open, ready } = usePlaidLink({ token, onSuccess, onExit });

  useEffect(() => {
    if (ready) open();
  }, [ready, open]);

  return null;
}

export default function PlaidLink({ compact = false, showLabel = false }) {
  const [linkToken, setLinkToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");

  const onSuccess = async (publicToken, metadata) => {
    try {
      setLoading(true);
      await api.post("/plaid/exchange-token", { public_token: publicToken, institution: metadata.institution });
      window.location.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  async function openLink() {
    try {
      setError("");
      setLoading(true);
      const response = await api.post("/plaid/create-link-token");
      setLinkToken(response.link_token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function syncAll() {
    try {
      setError("");
      setSyncing(true);
      await api.post("/plaid/sync");
      window.location.reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setSyncing(false);
    }
  }

  return (
    <div className={compact ? "flex gap-2" : "space-y-2"}>
      {linkToken && <PlaidLauncher token={linkToken} onSuccess={onSuccess} onExit={() => setLinkToken(null)} />}
      <button
        type="button"
        onClick={openLink}
        disabled={loading}
        title="Connect account"
        aria-label="Connect account"
        className={`${compact ? "w-11" : "w-full"} flex h-11 items-center justify-center gap-2 border border-vault-accent bg-vault-accent px-4 font-bold text-vault-bg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60`}
      >
        <Link2 size={18} className={loading ? "animate-pulse" : ""} aria-hidden="true" />
        {showLabel && <span>{loading ? "Connecting..." : "Connect Account"}</span>}
      </button>
      <button
        type="button"
        onClick={syncAll}
        disabled={syncing}
        title="Sync all"
        aria-label="Sync all"
        className={`${compact ? "w-11" : "w-full"} flex h-11 items-center justify-center gap-2 border border-vault-border bg-vault-surface px-4 font-semibold text-vault-muted transition hover:border-vault-accent/50 hover:text-vault-text disabled:opacity-60`}
      >
        <RefreshCw size={16} className={syncing ? "animate-spin" : ""} aria-hidden="true" />
        {showLabel && <span>{syncing ? "Syncing..." : "Sync All"}</span>}
      </button>
      {error && <p className="text-xs leading-5 text-vault-red">{error}</p>}
    </div>
  );
}
