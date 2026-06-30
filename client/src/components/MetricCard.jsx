const tone = {
  accent: "border-vault-accent/30 bg-vault-accent/5 text-vault-accent",
  red: "border-vault-red/30 bg-vault-red/5 text-vault-red",
  blue: "border-vault-blue/30 bg-vault-blue/5 text-vault-blue",
  gold: "border-vault-gold/30 bg-vault-gold/5 text-vault-gold"
};

export default function MetricCard({ label, value, subtext, icon: Icon, color = "accent" }) {
  return (
    <section className={`card-hover border p-4 ${tone[color]}`}>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-mono text-[11px] uppercase text-vault-muted">{label}</p>
        {Icon && <Icon size={18} aria-hidden="true" />}
      </div>
      <div className="number-font truncate text-xl font-bold text-vault-text lg:text-2xl">{value}</div>
      {subtext && <p className="mt-2 text-xs uppercase text-vault-muted">{subtext}</p>}
    </section>
  );
}
