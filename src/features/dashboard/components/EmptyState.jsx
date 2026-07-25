export default function EmptyState({ title, description, action }) {
  return (
    <div className="flex min-h-60 flex-col items-center justify-center rounded-2xl border border-dashed border-line/50 bg-surface/40 px-6 py-10 text-center">
      <h3 className="text-lg font-bold text-ink">{title}</h3>
      {description ? (
        <p className="mt-1 max-w-md text-sm text-body">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
