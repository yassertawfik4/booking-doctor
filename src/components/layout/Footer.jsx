import { Link } from "react-router-dom";
import {
  CloseIcon,
  FacebookIcon,
  LogoIcon,
  MailIcon,
  ShareIcon,
} from "../icons";
import { notifyInfo } from "../../lib/notifications";

const footerLinks = [
  { label: "Help Center", href: "#" },
  { label: "Contact", href: "#" },
  { label: "Privacy", href: "#" },
  { label: "Terms", href: "#" },
];

function InstagramIcon({ className = "" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedInIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.5 8.5A2.25 2.25 0 1 0 6.5 4a2.25 2.25 0 0 0 0 4ZM4.5 9.75h4v9.75h-4V9.75ZM11 9.75h3.85v1.33h.05c.54-1.02 1.85-2.08 3.8-2.08 4.07 0 4.82 2.68 4.82 6.16v4.34h-4v-3.85c0-.92-.02-2.1-1.28-2.1-1.28 0-1.48 1-1.48 2.03v3.92h-4V9.75Z" />
    </svg>
  );
}

function WhatsAppIcon({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.02 2.25a9.68 9.68 0 0 0-8.3 14.67L2.25 21.75l4.98-1.42a9.74 9.74 0 1 0 4.79-18.08Zm0 17.68a8 8 0 0 1-4.08-1.12l-.29-.17-2.96.84.87-2.87-.19-.3a8.03 8.03 0 1 1 6.65 3.62Zm4.4-5.98c-.24-.12-1.42-.7-1.64-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.01-.37-1.92-1.18-.71-.63-1.19-1.4-1.33-1.64-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.4h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.65.58.25 1.03.4 1.38.51.58.18 1.1.15 1.51.09.46-.07 1.42-.58 1.62-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
    </svg>
  );
}

function FooterShareMenu() {
  const shareUrl = () => window.location.href;
  const shareText = "Mokamel — Healthcare made simple";

  const openShareWindow = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const shareToFacebook = () => {
    openShareWindow(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl())}`,
    );
  };

  const shareToWhatsApp = () => {
    openShareWindow(
      `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl()}`)}`,
    );
  };

  const shareToLinkedIn = () => {
    openShareWindow(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl())}`,
    );
  };

  const shareToInstagram = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      notifyInfo("Link copied — paste it into your Instagram post or story.");
    } catch {
      notifyInfo("Copy the page link from your browser to share it on Instagram.");
    }
    openShareWindow("https://www.instagram.com/");
  };

  return (
    <div className="relative size-10">
      <div className="fab fab-flower !absolute !right-0 !bottom-0">
        <div
          tabIndex={0}
          role="button"
          aria-label="Share Mokamel"
          className="btn btn-lg btn-circle !size-10 !min-h-10 !border-0 !bg-surface !text-body !shadow-none transition hover:!bg-line hover:!text-brand"
        >
          <ShareIcon />
        </div>

        <button
          type="button"
          aria-label="Close share menu"
          onClick={(event) => event.currentTarget.blur()}
          className="fab-main-action btn btn-lg btn-circle !size-10 !min-h-10 !border-0 !bg-brand !text-on-brand shadow-lg shadow-brand/25 hover:!bg-brand-dark"
        >
          <CloseIcon />
        </button>

        <button
          type="button"
          aria-label="Share on Facebook"
          title="Share on Facebook"
          onClick={shareToFacebook}
          className="btn btn-lg btn-circle !size-10 !min-h-10 !border-0 !bg-card !text-[#1877F2] shadow-lg shadow-black/10 hover:!bg-[#1877F2]/10"
        >
          <FacebookIcon />
        </button>
        <button
          type="button"
          aria-label="Share on WhatsApp"
          title="Share on WhatsApp"
          onClick={shareToWhatsApp}
          className="btn btn-lg btn-circle !size-10 !min-h-10 !border-0 !bg-card !text-[#25D366] shadow-lg shadow-black/10 hover:!bg-[#25D366]/10"
        >
          <WhatsAppIcon className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Share on Instagram"
          title="Copy link for Instagram"
          onClick={shareToInstagram}
          className="btn btn-lg btn-circle !size-10 !min-h-10 !border-0 !bg-card !text-[#E4405F] shadow-lg shadow-black/10 hover:!bg-[#E4405F]/10"
        >
          <InstagramIcon className="size-5" />
        </button>
        <button
          type="button"
          aria-label="Share on LinkedIn"
          title="Share on LinkedIn"
          onClick={shareToLinkedIn}
          className="btn btn-lg btn-circle !size-10 !min-h-10 !border-0 !bg-card !text-[#0A66C2] shadow-lg shadow-black/10 hover:!bg-[#0A66C2]/10"
        >
          <LinkedInIcon className="size-5" />
        </button>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="w-full border-t border-line/20 bg-page py-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6">
        <Link to="/" className="flex flex-col items-center gap-1">
          <LogoIcon className="h-7 w-auto" />
          <span className="text-sm leading-none font-extrabold tracking-tight text-brand">
            Mokamel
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
          <FooterShareMenu />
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
