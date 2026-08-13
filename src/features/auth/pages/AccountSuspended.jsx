import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { InfoIcon, LogoutIcon } from "../../../components/icons";

export default function AccountSuspended() {
  const { signOut } = useAuth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-6 py-12">
      <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center shadow-sm">
        <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <InfoIcon className="size-7" />
        </span>
        <h1 className="text-2xl font-bold text-ink">Account suspended</h1>
        <p className="mt-2 text-sm text-body">
          Your account has been deactivated. Please contact support to restore
          access.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={signOut}
            className="inline-flex items-center gap-2 rounded-xl border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-surface"
          >
            <LogoutIcon />
            Sign out
          </button>
          <Link
            to="/"
            className="inline-flex items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-on-brand transition hover:bg-brand-dark"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
