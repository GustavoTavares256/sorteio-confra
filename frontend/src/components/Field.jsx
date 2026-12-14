const base = `w-full rounded-2xl border border-gold-400/20 bg-black/30 px-4 text-gold-100 placeholder:text-gold-100/30
  outline-none transition focus:border-gold-400/60 focus:bg-black/40 focus:ring-4 focus:ring-gold-400/10`;

export function Field({ label, hint, id, children }) {
  return (
    <label htmlFor={id} className="block space-y-1.5">
      {label && <span className="text-sm font-medium text-gold-200/90">{label}</span>}
      {children}
      {hint && <span className="block text-xs text-gold-100/45">{hint}</span>}
    </label>
  );
}

export function Input({ className = '', ...props }) {
  return <input className={`${base} h-12 ${className}`} {...props} />;
}

export function TextArea({ className = '', ...props }) {
  return <textarea className={`${base} min-h-24 resize-y py-3 ${className}`} {...props} />;
}
