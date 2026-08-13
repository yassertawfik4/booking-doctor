import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LogoIcon,
  HomeIcon,
  SearchIcon,
  BookingsIcon,
  ProfileIcon,
  LogoutIcon,
  ChevronDownIcon,
  FlaskIcon,
} from "../icons";
import ThemeToggle from "../theme/ThemeToggle";
import { useAuth } from "../../features/auth/hooks/useAuth.js";

const NotificationBell = lazy(
  () => import("../../features/notifications/components/NotificationBell"),
);

const navItems = [
  { label: "Home", to: "/", Icon: HomeIcon },
  { label: "Doctors", to: "/doctors", Icon: SearchIcon },
  { label: "Labs", to: "/laboratories", Icon: FlaskIcon },
  { label: "Bookings", to: "/bookings", Icon: BookingsIcon },
];

function UserMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  if (!user) return null;

  const initials = (user.name || user.email || "U")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-line/30 bg-card py-1 pl-1 pr-2 text-sm font-semibold text-ink transition hover:border-brand/40"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-accent text-xs font-bold text-on-brand">
          {user.image ? (
            <img
              src={user.image}
              alt=""
              className="size-full rounded-full object-cover"
            />
          ) : (
            initials
          )}
        </span>
        <span className="hidden max-w-[8rem] truncate sm:inline">
          {user.name?.split(" ")[0] || "Account"}
        </span>
        <ChevronDownIcon className="hidden text-muted sm:block" />
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-line/25 bg-card shadow-2xl">
          <div className="border-b border-line/20 px-4 py-3">
            <p className="truncate text-sm font-bold text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/profile");
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-ink transition hover:bg-surface"
          >
            <ProfileIcon />
            Profile
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate("/bookings");
            }}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-ink transition hover:bg-surface"
          >
            <BookingsIcon />
            My bookings
          </button>
          {user.role === "admin" ? (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/admin");
              }}
              className="flex w-full items-center gap-2 border-t border-line/20 px-4 py-2.5 text-sm text-brand transition hover:bg-surface"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="9" />
                <rect x="14" y="3" width="7" height="5" />
                <rect x="14" y="12" width="7" height="9" />
                <rect x="3" y="16" width="7" height="5" />
              </svg>
              Admin dashboard
            </button>
          ) : null}
          <button
            type="button"
            onClick={async () => {
              setOpen(false);
              await signOut();
              navigate("/");
            }}
            className="flex w-full items-center gap-2 border-t border-line/20 px-4 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
          >
            <LogoutIcon />
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Navbar() {
  const { pathname } = useLocation();
  const { isAuthenticated, isLoading, user } = useAuth();

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-line/20 bg-surface/80 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          {/* Stacked lockup: the mark sits above the wordmark, and the two are
              sized so their widths roughly match — the proportion the supplied
              logo uses. */}
          <Link to="/" className="flex flex-col items-center gap-1">
            <LogoIcon className="h-8 w-auto" />
            <span className="text-base leading-none font-extrabold tracking-tight text-brand">
              Mokamel
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => {
              const isActive =
                item.to === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.to);
              const className = `pb-1.5 text-sm font-medium tracking-[0.035em] transition ${
                isActive
                  ? "border-b-2 border-brand font-bold text-brand"
                  : "text-body hover:text-brand"
              }`;

              return item.to ? (
                <Link key={item.label} to={item.to} className={className}>
                  {item.label}
                </Link>
              ) : (
                <a key={item.label} href={item.href} className={className}>
                  {item.label}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                <Suspense fallback={null}>
                  <NotificationBell />
                </Suspense>
                <UserMenu />
              </>
            ) : isLoading ? null : (
              <>
                <Link
                  to="/login"
                  className="hidden px-4 py-2 text-sm font-medium tracking-[0.035em] text-body transition hover:text-brand sm:block"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="shrink-0 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold tracking-[0.035em] whitespace-nowrap text-on-accent shadow-[0_1px_1px_rgba(0,0,0,0.05)] transition hover:bg-brand-accent-dark sm:px-6 sm:py-2.5 sm:text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-line/20 bg-card/95 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-1px_2px_0_rgba(0,0,0,0.05)] backdrop-blur-md md:hidden">
        {navItems.map((item) => {
          const isActive =
            item.to === "/"
              ? pathname === "/"
              : pathname.startsWith(item.to);
          const className = `flex flex-col items-center gap-1 px-5 py-1 text-[11px] font-medium transition ${
            isActive ? "text-brand" : "text-body"
          }`;
          const content = (
            <>
              <item.Icon />
              {item.label}
            </>
          );

          return item.to ? (
            <Link key={item.label} to={item.to} className={className}>
              {content}
            </Link>
          ) : (
            <a key={item.label} href={item.href} className={className}>
              {content}
            </a>
          );
        })}
        {isAuthenticated ? (
          <Link
            to="/profile"
            className={`flex flex-col items-center gap-1 px-5 py-1 text-[11px] font-medium transition ${
              pathname === "/profile" ? "text-brand" : "text-body"
            }`}
          >
            <ProfileIcon />
            Profile
          </Link>
        ) : null}
        {isAuthenticated && user?.role === "admin" ? (
          <Link
            to="/admin"
            className={`flex flex-col items-center gap-1 px-5 py-1 text-[11px] font-medium transition ${
              pathname.startsWith("/admin") ? "text-brand" : "text-body"
            }`}
          >
            <span className="flex size-5 items-center justify-center text-current">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="9" />
                <rect x="14" y="3" width="7" height="5" />
                <rect x="14" y="12" width="7" height="9" />
                <rect x="3" y="16" width="7" height="5" />
              </svg>
            </span>
            Admin
          </Link>
        ) : null}
      </nav>
    </>
  );
}

export default Navbar;
