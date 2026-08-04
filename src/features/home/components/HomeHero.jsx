import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarCheckIcon,
  PhoneIcon,
  ShieldCheckIcon,
  StarFillIcon,
} from "../../../components/icons";
import heroConsultation from "../../../assets/home/hero-consultation.png";

export default function HomeHero() {
  return (
    <section
      id="home-hero"
      aria-labelledby="home-hero-heading"
      className="relative overflow-hidden bg-page"
    >
      <div
        className="pointer-events-none absolute -top-24 -right-24 size-[600px] rounded-tl-[360px] rounded-tr-[120px] rounded-br-[390px] rounded-bl-[210px] opacity-40 blur-3xl"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(52,223,183,0.2) 0%, rgba(0,107,86,0.1) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute bottom-0 left-0 size-[400px] rounded-tl-[240px] rounded-tr-[80px] rounded-br-[260px] rounded-bl-[140px] opacity-20 blur-2xl"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(52,223,183,0.2) 0%, rgba(0,107,86,0.1) 100%)",
        }}
      />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-12 px-6 py-14 lg:flex-row lg:py-20">
        <div className="flex flex-1 flex-col items-start gap-8">
          <span className="flex items-center gap-2 rounded-full border border-brand/20 bg-brand/10 px-4 py-2 text-xs font-semibold text-brand">
            <BadgeCheckIcon />
            Top-rated Medical Network
          </span>

          <h1 id="home-hero-heading" className="text-5xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-6xl">
            Healthcare
            <br />
            made{" "}
            <span className="relative inline-block">
              <span className="animate-shine bg-gradient-to-r from-brand via-brand-accent to-brand bg-[length:200%_100%] bg-clip-text text-transparent">
                simple
              </span>
              <svg
                className="absolute -bottom-2 left-0 w-full text-brand-accent"
                viewBox="0 0 200 18"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M3 12C40 5 90 4 130 7c25 2 50 4 67 8"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="animate-draw"
                  pathLength="1"
                />
              </svg>
              <span className="absolute -top-3 -right-5 text-lg text-brand-accent">
                ✦
              </span>
            </span>
            <span className="text-ink">.</span>
          </h1>

          <p className="max-w-lg text-lg leading-relaxed text-body">
            Connect with the world&apos;s leading specialists through our
            intuitive platform. Book appointments in seconds and manage your
            medical history with absolute precision.
          </p>

          <div className="flex w-full max-w-sm flex-nowrap items-center gap-2.5 pt-2 sm:w-auto sm:max-w-none sm:gap-4">
            <Link
              to="/doctors"
              className="group flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-2 text-sm font-extrabold tracking-[0.035em] whitespace-nowrap text-white shadow-lg shadow-brand/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-xl hover:shadow-brand/30 active:scale-[0.98] sm:flex-none sm:px-5"
            >
              Book Now
              <ArrowRightIcon className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <a
              href="tel:+201000000000"
              className="group flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line/50 bg-card px-3 shadow-sm transition-all duration-300 hover:border-brand/30 hover:bg-surface active:scale-[0.98] sm:flex-none sm:gap-2.5 sm:px-4"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-110">
                <PhoneIcon />
              </span>
              <span className="flex min-w-0 flex-col text-left">
                <span className="text-[10px] font-medium text-body sm:text-[11px]">
                  24/7 Support
                </span>
                <span className="truncate text-xs font-bold tracking-[0.02em] whitespace-nowrap text-ink sm:text-sm">
                  +20 100 000 0000
                </span>
              </span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2 text-sm text-body">
            <span className="flex items-center gap-2">
              <span className="text-brand">
                <ShieldCheckIcon />
              </span>
              Verified specialists
            </span>
            <span className="flex items-center gap-2">
              <span className="flex items-center">
                <StarFillIcon />
                <StarFillIcon />
                <StarFillIcon />
                <StarFillIcon />
                <StarFillIcon />
              </span>
              <span>
                <span className="font-bold text-ink">4.9</span> from 12k+
                patients
              </span>
            </span>
          </div>
        </div>

        <div className="relative hidden flex-1 items-center justify-center px-6 py-10 lg:flex lg:py-0">
          <div className="aspect-[4/5] w-full max-w-md overflow-hidden rounded-[40px] shadow-[0_0_0_8px_rgba(255,255,255,0.5),0_25px_50px_-12px_rgba(0,0,0,0.25)]">
            <img
              src={heroConsultation}
              alt="Doctor consulting with a patient"
              width="896"
              height="1200"
              fetchPriority="high"
              decoding="async"
              className="size-full object-cover"
            />
          </div>

          <div className="absolute -bottom-6 left-0 hidden max-w-[240px] items-center gap-4 rounded-2xl border border-white/30 bg-card/70 p-4 shadow-xl backdrop-blur-md sm:-left-12 lg:flex">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-accent">
              <CalendarCheckIcon />
            </span>
            <div>
              <p className="text-xs font-semibold text-ink">Available Today</p>
              <p className="text-sm text-body">8 Specialists online</p>
            </div>
          </div>

          <div className="absolute top-12 right-0 hidden flex-col gap-2 rounded-2xl border border-white/30 bg-card/70 p-4 shadow-xl backdrop-blur-md sm:-right-6 lg:flex">
            <div className="flex items-center">
              <span className="size-8 rounded-full border-2 border-card bg-slate-200" />
              <span className="-ml-3 size-8 rounded-full border-2 border-card bg-slate-300" />
              <span className="-ml-3 size-8 rounded-full border-2 border-card bg-slate-400" />
              <span className="-ml-3 flex size-8 items-center justify-center rounded-full border-2 border-card bg-brand text-[10px] text-white">
                +9
              </span>
            </div>
            <p className="text-xs font-bold text-ink">Trusted by Thousands</p>
          </div>
        </div>
      </div>
    </section>
  );
}
