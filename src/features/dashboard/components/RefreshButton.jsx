import { RefreshIcon } from "../../../components/icons";

export default function RefreshButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-line/30 bg-card p-2 text-body transition hover:bg-surface"
      aria-label="Refresh"
    >
      <RefreshIcon />
    </button>
  );
}
