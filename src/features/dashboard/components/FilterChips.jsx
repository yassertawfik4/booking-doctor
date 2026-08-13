export default function FilterChips({
  items,
  value,
  onChange,
  className = "flex flex-wrap items-center gap-2",
}) {
  return (
    <div className={className}>
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={
            "whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 " +
            (value === item
              ? "border-brand bg-brand text-on-brand"
              : "border-line/30 bg-card text-body hover:border-brand/40")
          }
        >
          {item}
        </button>
      ))}
    </div>
  );
}
