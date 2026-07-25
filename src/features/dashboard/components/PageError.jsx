export default function PageError({ error }) {
  if (!error) return null;
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
    >
      {error.message || "Something went wrong."}
    </div>
  );
}
