import { Link, useLocation } from "react-router-dom";
import { LogoIcon, HomeIcon, SearchIcon, BookingsIcon } from "../icons";
import ThemeToggle from "../theme/ThemeToggle";

const navItems = [
  { label: "Home", to: "/", Icon: HomeIcon },
  { label: "Doctors", to: "/doctors", Icon: SearchIcon },
  { label: "Bookings", to: "/bookings", Icon: BookingsIcon },
];

function Navbar() {
  const { pathname } = useLocation();

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-line/20 bg-surface/80 shadow-[0_1px_2px_0_rgba(0,0,0,0.05)] backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="size-[25px]">
              <LogoIcon />
            </span>
            <span className="text-2xl font-extrabold text-brand">
              HealthSync
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => {
              const isActive = item.to && pathname === item.to;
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

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              to="/login"
              className="hidden px-4 py-2 text-sm font-medium tracking-[0.035em] text-body transition hover:text-brand sm:block"
            >
              Log In
            </Link>
            <Link
              to="/register"
              className="shrink-0 rounded-full bg-brand-accent px-4 py-2 text-xs font-bold tracking-[0.035em] whitespace-nowrap text-brand-dark shadow-[0_1px_1px_rgba(0,0,0,0.05)] transition hover:bg-brand-accent-dark sm:px-6 sm:py-2.5 sm:text-sm"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <nav className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-around border-t border-line/20 bg-card/95 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-1px_2px_0_rgba(0,0,0,0.05)] backdrop-blur-md md:hidden">
        {navItems.map((item) => {
          const isActive = item.to && pathname === item.to;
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
      </nav>
    </>
  );
}

export default Navbar;
