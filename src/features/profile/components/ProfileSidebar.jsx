import { LogoutIcon } from "../../../components/icons";

function initialsOf(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() || "").join("");
}

export default function ProfileSidebar({ user, onSignOut }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex size-28 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-accent text-3xl font-extrabold text-on-brand shadow-lg">
        {user.image ? (
          <img
            src={user.image}
            alt={user.name}
            className="size-full rounded-full object-cover"
          />
        ) : (
          initialsOf(user.name)
        )}
      </div>
      <h1 className="mt-4 text-2xl font-extrabold text-ink">{user.name}</h1>
      <p className="text-sm text-body">{user.email}</p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span
          className={
            "rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] " +
            (user.isActive
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-700")
          }
        >
          {user.isActive ? "Active" : "Suspended"}
        </span>
        {user.role === "admin" ? (
          <span className="rounded-full bg-brand/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-brand">
            Admin
          </span>
        ) : null}
        {user.emailVerified ? (
          <span className="rounded-full bg-brand/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-brand">
            Email verified
          </span>
        ) : (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-amber-700">
            Email not verified
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onSignOut}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line/30 bg-card px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface"
      >
        <LogoutIcon />
        Sign out
      </button>
    </div>
  );
}
