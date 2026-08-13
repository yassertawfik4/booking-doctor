import {
  ArrowRightIcon,
  InfoIcon,
} from "../../../components/icons";
import { formatDateLong } from "../../../lib/format";

function formatDate(value) {
  if (!value) return "—";
  return formatDateLong(value);
}

export default function AccountDetails({ user, onNavigate }) {
  return (
    <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <InfoIcon />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Account information
          </p>
          <h2 className="mt-1 text-xl font-bold text-ink">Your details</h2>
        </div>
      </div>

      <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            Full name
          </dt>
          <dd className="mt-1 text-sm font-semibold text-ink">{user.name}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            Email
          </dt>
          <dd className="mt-1 text-sm font-semibold text-ink">{user.email}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            Phone
          </dt>
          <dd className="mt-1 text-sm font-semibold text-ink">
            {user.phoneNumber || <span className="text-muted">Not set</span>}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            Member since
          </dt>
          <dd className="mt-1 text-sm font-semibold text-ink">
            {formatDate(user.createdAt)}
          </dd>
        </div>
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate("/doctors")}
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
        >
          Find a doctor
          <ArrowRightIcon />
        </button>
        <button
          type="button"
          onClick={() => onNavigate("/bookings")}
          className="inline-flex items-center gap-2 rounded-xl border border-line/30 bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-surface"
        >
          My bookings
          <ArrowRightIcon />
        </button>
      </div>
    </article>
  );
}
