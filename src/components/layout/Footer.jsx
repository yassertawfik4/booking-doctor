import { Link } from "react-router-dom";
import { LogoIcon, MailIcon, ShareIcon } from "../icons";

const footerLinks = [
  { label: "Help Center", href: "#" },
  { label: "Contact", href: "#" },
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
];

function Footer() {
  return (
    <footer className="w-full border-t border-line/20 bg-page py-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6">
        <Link to="/" className="flex items-center gap-2">
          <span className="size-[25px]">
            <LogoIcon />
          </span>
          <span className="text-lg font-extrabold text-brand">
            HealthSync
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {footerLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-body transition hover:text-brand"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Share"
            className="flex size-10 items-center justify-center rounded-full bg-surface text-body transition hover:bg-line"
          >
            <ShareIcon />
          </button>
          <button
            type="button"
            aria-label="Email"
            className="flex size-10 items-center justify-center rounded-full bg-surface text-body transition hover:bg-line"
          >
            <MailIcon />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
