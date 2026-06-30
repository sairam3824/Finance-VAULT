export default function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="panel grid min-h-[360px] place-items-center p-8 text-center">
      <div className="max-w-xl">
        {Icon && <Icon className="mx-auto mb-5 text-vault-accent" size={42} aria-hidden="true" />}
        <p className="panel-title mb-3">Awaiting signal</p>
        <h2 className="font-display text-3xl font-extrabold">{title}</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-vault-muted">{children}</p>
      </div>
    </div>
  );
}
