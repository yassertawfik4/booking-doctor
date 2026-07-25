export default function StatCard({ label, value, hint, tone = "brand", icon: Icon }) {
  const toneClass = {
    brand: "bg-brand/10 text-brand",
    emerald: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
    sky: "bg-sky-100 text-sky-700",
    red: "bg-red-100 text-red-700",
  }[tone] || "bg-brand/10 text-brand";

  return (
    <article className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-muted">
          {label}
        </p>
        {Icon ? (
          <span className={`flex size-8 items-center justify-center rounded-lg ${toneClass}`}>
            <Icon className="size-4" />
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-3xl font-extrabold text-ink">{value}</p>
      {hint ? <p className="mt-1 text-xs text-body">{hint}</p> : null}
    </article>
  );
}
