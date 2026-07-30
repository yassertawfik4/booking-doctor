import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/hooks/useAuth.js";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  BookingsIcon,
  CalendarIcon,
  CloseIcon,
  HomeIcon,
  LogoutIcon,
  ProfileIcon,
  SearchIcon,
  StethoscopeIcon,
  UserIcon,
  LogoIcon,
} from "../../../components/icons";

const navItems = [
  { to: "/admin", label: "Overview", Icon: HomeIcon, end: true },
  { to: "/admin/doctors", label: "Doctors", Icon: StethoscopeIcon },
  { to: "/admin/categories", label: "Categories", Icon: BadgeCheckIcon },
  { to: "/admin/slots", label: "Slots", Icon: CalendarIcon },
  { to: "/admin/appointments", label: "Appointments", Icon: BookingsIcon },
  { to: "/admin/users", label: "Users", Icon: UserIcon },
  { to: "/admin/reviews", label: "Reviews", Icon: SearchIcon },
];

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 px-6 py-6">
        <span className="size-8">
          <LogoIcon />
        </span>
        <span className="text-lg font-extrabold tracking-tight text-ink">
          HealthSync <span className="text-brand">Admin</span>
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-2">
        <p className="px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
          Manage
        </p>
        <ul className="space-y-1">
          {navItems.map(({ to, label, Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition " +
                  (isActive
                    ? "bg-brand text-white shadow-sm shadow-brand/20"
                    : "text-body hover:bg-surface hover:text-ink")
                }
              >
                <span className="flex size-5 items-center justify-center">
                  <Icon className="size-4" />
                </span>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>

        <p className="mt-6 px-3 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted">
          Quick links
        </p>
        <ul className="space-y-1">
          <li>
            <NavLink
              to="/doctors"
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-body transition hover:bg-surface hover:text-ink"
            >
              <ArrowRightIcon className="size-4" />
              Public site
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/profile"
              onClick={onNavigate}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-body transition hover:bg-surface hover:text-ink"
            >
              <ProfileIcon className="size-4" />
              My profile
            </NavLink>
          </li>
        </ul>
      </nav>
    </div>
  );
}

function AdminUserMenu() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const initials = (user.name || user.email || "A")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <div className="flex items-center gap-3">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-bold text-ink">{user.name}</p>
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-brand">
          Administrator
        </p>
      </div>
      <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-accent text-sm font-bold text-white">
        {initials}
      </span>
      <button
        type="button"
        onClick={async () => {
          await signOut();
          navigate("/");
        }}
        className="inline-flex items-center gap-1 rounded-lg border border-line/30 bg-card px-3 py-1.5 text-xs font-semibold text-body transition hover:bg-gray-50"
      >
        <LogoutIcon className="size-3.5" />
        Sign out
      </button>
    </div>
  );
}

function MobileToggle({ open, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={open ? "Close menu" : "Open menu"}
      className="rounded-lg border border-line/30 bg-card p-2 text-ink lg:hidden"
    >
      {open ? <CloseIcon className="size-5" /> : (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      )}
    </button>
  );
}

export default function DashboardLayout({ children, title, subtitle, action }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-page">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-line/20 bg-card lg:sticky lg:top-0 lg:block lg:h-screen">
          <SidebarContent />
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/40"
            />
            <aside className="absolute inset-y-0 left-0 w-72 max-w-[85%] border-r border-line/20 bg-card shadow-2xl">
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </aside>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-line/20 bg-surface/85 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <MobileToggle
                  open={mobileOpen}
                  onToggle={() => setMobileOpen((o) => !o)}
                />
                <div className="min-w-0">
                  <h1 className="truncate text-base font-bold text-ink sm:text-lg">
                    {title}
                  </h1>
                  {subtitle ? (
                    <p className="hidden truncate text-xs text-body sm:block">
                      {subtitle}
                    </p>
                  ) : null}
                </div>
              </div>
              <div className="flex items-center gap-3">
                {action}
                <AdminUserMenu />
              </div>
            </div>
          </header>

          <main className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
