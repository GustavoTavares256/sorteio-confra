export default function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gold-400/15 px-6 py-10 text-center">
      {Icon && <Icon className="size-8 text-gold-400/50" strokeWidth={1.4} />}
      <p className="font-display text-xl text-gold-100/90">{title}</p>
      {children && <p className="max-w-sm text-sm text-gold-100/50">{children}</p>}
    </div>
  );
}
