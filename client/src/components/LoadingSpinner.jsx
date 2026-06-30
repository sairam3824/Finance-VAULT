export default function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="grid min-h-[360px] place-items-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-vault-border border-t-vault-accent" />
        <p className="font-mono text-xs uppercase text-vault-muted">{label}</p>
      </div>
    </div>
  );
}
