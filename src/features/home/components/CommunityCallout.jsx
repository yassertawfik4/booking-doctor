import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  FlaskIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
} from "../../../components/icons";

export default function CommunityCallout() {
  return (
    <section
      id="get-started"
      aria-labelledby="get-started-heading"
      className="mx-auto max-w-7xl px-6 pb-16 lg:pb-24"
    >
      <div className="relative overflow-hidden rounded-[40px] bg-brand p-10 lg:p-16 dark:bg-brand-dark">
        <span className="pointer-events-none absolute -top-36 -right-28 size-[32rem] rounded-full border-[52px] border-white/10" />
        <span className="pointer-events-none absolute -bottom-44 left-1/3 size-96 rounded-full bg-brand-accent/20 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-16">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-[0.08em] text-brand-accent uppercase">
              <BadgeCheckIcon /> Care made simple
            </p>
            <h2 id="get-started-heading" className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Take the next step in your <span className="text-brand-accent">care</span>.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/85">
              Find the right specialist or reserve your laboratory visit in a
              few clear steps. Your bookings and care history stay organised
              in one secure account.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-white/80">
              <span className="flex items-center gap-2">
                <ShieldCheckIcon /> Secure health information
              </span>
              <span className="flex items-center gap-2">
                <BadgeCheckIcon /> Trusted providers
              </span>
            </div>
          </div>

          <div className="w-full max-w-md rounded-[2rem] border border-white/20 bg-white/10 p-5 shadow-2xl shadow-black/10 backdrop-blur-md lg:justify-self-end">
            <p className="text-xs font-bold tracking-[0.1em] text-brand-accent uppercase">
              Start here
            </p>
            <h3 className="mt-2 text-2xl font-bold text-white">
              What do you need today?
            </h3>

            <div className="mt-5 grid gap-3">
              <Link
                to="/doctors"
                className="group flex items-center justify-between rounded-2xl bg-white px-5 py-4 text-sm font-bold text-brand shadow-lg transition hover:-translate-y-0.5 hover:bg-brand-mint"
              >
                <span className="flex items-center gap-3">
                  <StethoscopeIcon className="size-5" /> Find a doctor
                </span>
                <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/laboratories"
                className="group flex items-center justify-between rounded-2xl border border-white/25 bg-white/10 px-5 py-4 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
              >
                <span className="flex items-center gap-3">
                  <FlaskIcon className="size-5 text-brand-accent" /> Explore laboratories
                </span>
                <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <p className="mt-5 text-center text-xs leading-5 text-white/65">
              No subscription needed—just the care tools you need, when you
              need them.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
