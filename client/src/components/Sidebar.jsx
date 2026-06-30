import { ArrowLeftRight, LayoutDashboard, Sparkles, TrendingUp } from "lucide-react";
import { NavLink } from "react-router-dom";
import PlaidLink from "./PlaidLink.jsx";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { to: "/investments", label: "Investments", icon: TrendingUp },
  { to: "/insights", label: "AI Insights", icon: Sparkles }
];

export default function Sidebar() {
  return (
    <aside className="fixed inset-x-0 top-0 z-30 flex h-20 items-center border-b border-vault-border bg-vault-bg/95 px-4 backdrop-blur md:inset-y-0 md:left-0 md:h-auto md:w-20 md:flex-col md:border-b-0 md:border-r md:px-3 md:py-4">
      <div className="flex items-center gap-3 md:flex-col md:gap-2">
        <div className="grid h-11 w-11 place-items-center border border-vault-accent/60 bg-vault-accent text-vault-bg shadow-[0_0_28px_rgba(0,255,136,0.22)]">
          <span className="font-display text-xl font-extrabold">V</span>
        </div>
        <div className="hidden sm:block md:hidden">
          <div className="font-display text-xl font-extrabold tracking-normal">VAULT</div>
          <div className="font-mono text-[10px] uppercase text-vault-muted">Personal Finance OS</div>
        </div>
      </div>
      <nav className="ml-auto flex items-center gap-1 md:ml-0 md:mt-8 md:flex-col md:gap-3" aria-label="Primary">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              `group relative grid h-11 w-11 place-items-center border text-sm font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-vault-accent ${
                isActive
                  ? "border-vault-accent bg-vault-accent text-vault-bg"
                  : "border-vault-border bg-vault-surface text-vault-muted hover:border-vault-accent/60 hover:text-vault-text"
              }`
            }
          >
            <Icon size={18} aria-hidden="true" />
            <span aria-hidden="true" className="pointer-events-none absolute left-14 hidden whitespace-nowrap border border-vault-border bg-vault-surface px-2 py-1 font-mono text-[10px] uppercase text-vault-text opacity-0 shadow-xl transition group-hover:opacity-100 md:block">{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="ml-3 md:hidden">
        <PlaidLink compact />
      </div>
      <div className="mt-auto hidden w-full border-t border-vault-border pt-4 md:block">
        <PlaidLink />
      </div>
    </aside>
  );
}
