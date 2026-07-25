export function Field({ label, hint, error, children, required }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold tracking-[0.05em] text-body uppercase">
        {label}
        {required ? <span className="ml-0.5 text-red-500">*</span> : null}
      </span>
      {children}
      {hint && !error ? (
        <span className="text-[11px] text-muted">{hint}</span>
      ) : null}
      {error ? (
        <span className="text-[11px] text-red-600">{error}</span>
      ) : null}
    </label>
  );
}

const inputBase =
  "w-full rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-brand";

export function TextInput({ className = "", ...props }) {
  return <input className={`${inputBase} ${className}`} {...props} />;
}

export function Textarea({ className = "", ...props }) {
  return (
    <textarea
      className={`${inputBase} resize-y ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", children, ...props }) {
  return (
    <select className={`${inputBase} ${className}`} {...props}>
      {children}
    </select>
  );
}
