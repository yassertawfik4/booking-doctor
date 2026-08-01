const selectBase =
  "select w-full rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:outline-none";

export default function Select({ className = "", children, ...props }) {
  return (
    <select className={`${selectBase} ${className}`} {...props}>
      {children}
    </select>
  );
}
