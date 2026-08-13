import {
  ArrowRightIcon,
  BadgeCheckIcon,
  LockIcon,
  ShieldCheckIcon,
  ZapIcon,
} from "../../../components/icons";

const features = [
  {
    Icon: ShieldCheckIcon,
    title: "Expert Specialists",
    description:
      "Every doctor on our platform undergoes a rigorous verification process to ensure you receive world-class care.",
    stat: "500+ verified doctors",
  },
  {
    Icon: ZapIcon,
    title: "Instant Booking",
    description:
      "Skip the phone calls. View real-time availability and confirm your appointment in just a few clicks.",
    stat: "Under 60 seconds",
    featured: true,
  },
  {
    Icon: LockIcon,
    title: "Secure Records",
    description:
      "Your health data is encrypted and private. Access your prescriptions and history anytime, anywhere.",
    stat: "256-bit encryption",
  },
];

export default function DoctorDirectoryBenefits() {
  return (
    <section id="doctor-booking-benefits" aria-labelledby="doctor-benefits-heading" className="relative overflow-hidden bg-surface px-6 py-20 lg:py-28">
      <div
        className="pointer-events-none absolute -top-32 -left-32 size-[500px] rounded-full opacity-40 blur-3xl"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(192,144,44,0.25) 0%, rgba(47,52,56,0.08) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute -right-32 -bottom-32 size-[500px] rounded-full opacity-30 blur-3xl"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(192,144,44,0.2) 0%, rgba(47,52,56,0.1) 100%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-card/70 px-4 py-2 text-xs font-semibold tracking-[0.05em] text-brand uppercase backdrop-blur-sm">
            <BadgeCheckIcon />
            Why Mokamel
          </span>
          <h2 id="doctor-benefits-heading" className="mt-6 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Healthcare that puts{" "}
            <span className="bg-gradient-to-r from-brand to-brand-accent bg-clip-text text-transparent">
              you first
            </span>
          </h2>
          <p className="mt-4 text-lg text-body">
            We&apos;re redefining the healthcare experience in Egypt with a
            focus on quality, speed, and security.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {features.map(
            ({ Icon, title, description, stat, featured }, index) => (
              <div
                key={title}
                className={`group relative overflow-hidden rounded-3xl p-8 transition-all duration-500 hover:-translate-y-2 md:p-9 ${
                  featured
                    ? "bg-gradient-to-br from-panel to-panel-deep text-on-panel shadow-2xl shadow-brand/30 md:-translate-y-4 md:scale-[1.03]"
                    : "border border-white/60 bg-card/70 text-ink shadow-sm backdrop-blur-md hover:border-brand/20 hover:shadow-xl hover:shadow-brand/10"
                }`}
              >
                <span
                  className={`pointer-events-none absolute -top-16 -right-16 size-48 rounded-full blur-3xl transition-opacity duration-500 ${
                    featured
                      ? "bg-brand-accent/30 opacity-100"
                      : "bg-brand-accent/20 opacity-0 group-hover:opacity-100"
                  }`}
                />

                {!featured && (
                  <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-brand to-brand-accent transition-transform duration-500 group-hover:scale-x-100" />
                )}

                <span
                  className={`absolute top-6 right-7 text-6xl font-bold transition-all duration-500 group-hover:scale-110 ${
                    featured
                      ? "text-white/15"
                      : "text-brand/5 group-hover:text-brand/10"
                  }`}
                >
                  0{index + 1}
                </span>

                {featured && (
                  <span className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold tracking-[0.1em] text-brand-mint uppercase backdrop-blur-sm">
                    <span className="flex size-1.5 animate-pulse rounded-full bg-brand-accent" />
                    Most loved
                  </span>
                )}

                <div className="relative w-fit">
                  <span
                    className={`absolute inset-0 rounded-2xl blur-md transition-opacity duration-500 ${
                      featured
                        ? "bg-brand-accent/50 opacity-100"
                        : "bg-brand/30 opacity-0 group-hover:opacity-100"
                    }`}
                  />
                  <div
                    className={`relative flex size-16 items-center justify-center rounded-2xl shadow-lg transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${
                      featured
                        ? "bg-white/20 text-white ring-1 ring-white/30 backdrop-blur-sm"
                        : "bg-gradient-to-br from-brand to-brand-accent text-on-brand shadow-brand/25"
                    }`}
                  >
                    <Icon />
                  </div>
                </div>

                <h3
                  className={`mt-6 text-2xl font-bold ${
                    featured ? "text-white" : "text-ink"
                  }`}
                >
                  {title}
                </h3>
                <p
                  className={`mt-3 text-base leading-relaxed ${
                    featured ? "text-white/80" : "text-body"
                  }`}
                >
                  {description}
                </p>

                <div
                  className={`mt-6 flex items-center gap-2 border-t pt-4 text-sm font-semibold ${
                    featured
                      ? "border-white/20 text-brand-mint"
                      : "border-line/30 text-brand"
                  }`}
                >
                  <span className="flex size-1.5 rounded-full bg-brand-accent" />
                  {stat}
                </div>

                <button
                  type="button"
                  className={`group/link mt-6 flex items-center gap-2 text-sm font-bold transition-colors ${
                    featured
                      ? "text-white hover:text-brand-mint"
                      : "text-brand hover:text-brand-dark"
                  }`}
                >
                  Learn more
                  <ArrowRightIcon className="transition-transform duration-300 group-hover/link:translate-x-1" />
                </button>
              </div>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
