import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  CalendarIcon,
  FlaskIcon,
  ShieldCheckIcon,
  StethoscopeIcon,
} from "../../../components/icons";

const SERVICES = [
  {
    number: "01",
    Icon: StethoscopeIcon,
    eyebrow: "Specialist care",
    title: "Find the right doctor",
    description:
      "Browse trusted specialists by specialty and location, then review their profile before you book.",
    action: "Browse doctors",
    to: "/doctors",
  },
  {
    number: "02",
    Icon: CalendarIcon,
    eyebrow: "Simple booking",
    title: "Reserve in a few steps",
    description:
      "Choose a suitable visit time, add a note if needed, and keep every upcoming appointment in one place.",
    action: "View my bookings",
    to: "/bookings",
  },
  {
    number: "03",
    Icon: FlaskIcon,
    eyebrow: "Laboratory visits",
    title: "Book tests with confidence",
    description:
      "Compare laboratories, select your test or package, and receive a queue number for your visit.",
    action: "Explore laboratories",
    to: "/laboratories",
  },
  {
    number: "04",
    Icon: ShieldCheckIcon,
    eyebrow: "Your health history",
    title: "Keep care organised",
    description:
      "Access your bookings and medical records securely whenever you need to revisit your care journey.",
    action: "Go to my records",
    to: "/bookings",
  },
];

function ServiceCard({ service, isDuplicate = false }) {
  const { number, Icon, eyebrow, title, description, action, to } = service;

  return (
    <Link
      to={to}
      tabIndex={isDuplicate ? -1 : undefined}
      aria-hidden={isDuplicate || undefined}
      className="group relative flex min-h-72 w-72 flex-col overflow-hidden rounded-3xl border border-line/20 bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-xl hover:shadow-brand/10 sm:w-80"
    >
      <span className="absolute top-5 right-6 text-xs font-extrabold tracking-[0.12em] text-brand/35 transition group-hover:text-brand/70">
        {number}
      </span>
      <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand transition duration-300 group-hover:scale-110 group-hover:bg-brand group-hover:text-on-brand">
        <Icon className="size-6" />
      </span>

      <p className="mt-7 text-xs font-bold tracking-[0.08em] text-brand uppercase">
        {eyebrow}
      </p>
      <h3 className="mt-2 text-xl font-bold tracking-tight text-ink">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-body">{description}</p>

      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-brand">
        {action}
        <ArrowRightIcon className="transition-transform duration-300 group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

export default function OurServices() {
  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative overflow-hidden border-y border-line/15 bg-page"
    >
      <span className="pointer-events-none absolute -top-40 -right-32 size-96 rounded-full bg-brand-accent/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold tracking-[0.14em] text-brand uppercase">
              How we help
            </p>
            <h2 id="services-heading" className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Everything you need for a clearer care journey.
            </h2>
          </div>
          <p className="max-w-md text-base leading-7 text-body">
            Mokamel brings appointments, laboratory visits, and your care
            history together in one secure place.
          </p>
        </div>

        <div className="mt-10 -mx-6 overflow-hidden px-6">
          <div className="services-marquee-track flex w-max">
            <div className="flex gap-4 pr-4">
              {SERVICES.map((service) => (
                <ServiceCard key={service.number} service={service} />
              ))}
            </div>
            <div className="flex gap-4 pr-4" aria-hidden="true">
              {SERVICES.map((service) => (
                <ServiceCard
                  key={`duplicate-${service.number}`}
                  service={service}
                  isDuplicate
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
