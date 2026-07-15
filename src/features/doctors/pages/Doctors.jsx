import {
  SearchIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  MapPinIcon,
  StethoscopeIcon,
  StarFillIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ShieldCheckIcon,
  ZapIcon,
  LockIcon,
  ArrowRightIcon,
} from "../../../components/icons";
import omar from "../../../assets/doctors/omar.png";
import layla from "../../../assets/doctors/layla.png";
import youssef from "../../../assets/doctors/youssef.png";
import hana from "../../../assets/doctors/hana.png";
import khaled from "../../../assets/doctors/khaled.png";

const doctors = [
  {
    image: omar,
    name: "Dr. Omar El-Farouk",
    specialty: "Senior Cardiologist",
    location: "New Cairo, Cairo",
    rating: "4.9",
    fee: "350 EGP",
  },
  {
    image: layla,
    name: "Dr. Layla Mansour",
    specialty: "Consultant Pediatrics",
    location: "Maadi, Cairo",
    rating: "5.0",
    fee: "300 EGP",
  },
  {
    image: youssef,
    name: "Dr. Youssef Zaki",
    specialty: "Neurology Specialist",
    location: "Smouha, Alexandria",
    rating: "4.8",
    fee: "450 EGP",
  },
  {
    image: hana,
    name: "Dr. Hana Selim",
    specialty: "Dermatology & Laser",
    location: "Heliopolis, Cairo",
    rating: "4.7",
    fee: "400 EGP",
  },
  {
    image: khaled,
    name: "Dr. Khaled Nour",
    specialty: "Eye Care Consultant",
    location: "Sheikh Zayed, Giza",
    rating: "4.9",
    fee: "350 EGP",
  },
];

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

const Doctors = () => {
  return (
    <>
      {/* Hero Search Section */}
      <section className="bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold tracking-tight text-ink sm:text-6xl lg:text-7xl">
              Find the right{" "}
              <span className="relative inline-block">
                <span className="animate-shine bg-gradient-to-r from-brand via-brand-accent to-brand bg-[length:200%_100%] bg-clip-text text-transparent">
                  care
                </span>
                <svg
                  className="absolute -bottom-2 left-0 w-full text-brand-accent"
                  viewBox="0 0 120 18"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 11C25 5 60 4 85 6c14 1 26 3 32 7"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    className="animate-draw"
                    pathLength="1"
                  />
                </svg>
                <span className="absolute -top-3 -right-4 text-base text-brand-accent">
                  ✦
                </span>
              </span>{" "}
              for you.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-body">
              Connect with world-class specialists in Egypt. Book appointments
              instantly with verified ratings and transparent pricing.
            </p>
          </div>

          {/* Search Bar */}
          <div className="mt-10 grid grid-cols-1 gap-4 rounded-3xl bg-card p-6 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] md:grid-cols-2 lg:grid-cols-[1fr_16rem_16rem_auto] lg:items-end">
            <div className="flex flex-col gap-2">
              <label className="pl-1 text-xs font-semibold tracking-[0.05em] text-body uppercase">
                Search by name
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray-500">
                  <SearchIcon />
                </span>
                <input
                  type="text"
                  placeholder="Dr. Sarah Ahmed..."
                  className="h-14 w-full rounded-2xl border border-line bg-card pr-4 pl-12 text-sm text-ink placeholder-gray-500 outline-none focus:border-brand"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="pl-1 text-xs font-semibold tracking-[0.05em] text-body uppercase">
                Specialty
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray-500">
                  <StethoscopeIcon />
                </span>
                <select
                  className="h-14 w-full appearance-none rounded-2xl border border-line bg-card pr-10 pl-12 text-sm text-ink outline-none focus:border-brand"
                  defaultValue=""
                >
                  <option value="">All Specialties</option>
                  <option>Cardiology</option>
                  <option>Pediatrics</option>
                  <option>Neurology</option>
                  <option>Dermatology</option>
                  <option>Ophthalmology</option>
                </select>
                <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-gray-500">
                  <ChevronDownIcon />
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="pl-1 text-xs font-semibold tracking-[0.05em] text-body uppercase">
                Location
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray-500">
                  <MapPinIcon />
                </span>
                <select
                  className="h-14 w-full appearance-none rounded-2xl border border-line bg-card pr-10 pl-12 text-sm text-ink outline-none focus:border-brand"
                  defaultValue=""
                >
                  <option value="">All Cities</option>
                  <option>Cairo</option>
                  <option>Alexandria</option>
                  <option>Giza</option>
                </select>
                <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-gray-500">
                  <ChevronDownIcon />
                </span>
              </div>
            </div>

            <button
              type="button"
              className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand px-10 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark"
            >
              Search
              <SearchIcon />
            </button>
          </div>
        </div>
      </section>

      {/* Results Info */}
      <section className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-line/20 py-6 sm:flex-row sm:items-center">
          <p className="text-base text-body">
            Showing 124 results for{" "}
            <span className="font-bold text-ink">Top Rated Doctors</span>
          </p>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium tracking-[0.05em] text-body">
              Sort by:
            </span>
            <button
              type="button"
              className="flex items-center gap-1 text-base font-semibold text-brand"
            >
              Highest Rated
              <ChevronDownIcon />
            </button>
          </div>
        </div>
      </section>

      {/* Doctor Grid */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doctor) => (
            <div
              key={doctor.name}
              className="relative rounded-2xl border border-line/20 bg-card p-8 transition-shadow hover:shadow-lg"
            >
              <span className="absolute top-6 right-6 flex items-center gap-1 rounded-full border border-brand/10 bg-brand/5 px-3 py-1">
                <StarFillIcon className="text-brand" />
                <span className="text-xs font-bold text-brand">
                  {doctor.rating}
                </span>
              </span>

              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <div className="size-24 overflow-hidden rounded-full border-2 border-brand/10 p-0.5 shadow-sm">
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="size-full rounded-full object-cover"
                    />
                  </div>
                  <span className="absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full border border-line/20 bg-card text-brand shadow-sm">
                    <BadgeCheckIcon />
                  </span>
                </div>

                <h3 className="mt-4 text-2xl font-semibold text-ink">
                  {doctor.name}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand">
                  <StethoscopeIcon />
                  {doctor.specialty}
                </p>
                <p className="mt-1 flex items-center gap-1 text-base text-body">
                  <MapPinIcon />
                  {doctor.location}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl bg-surface px-4 py-3">
                <span className="text-xs font-semibold text-body">
                  Consultation Fee
                </span>
                <span className="text-base font-bold text-ink">
                  {doctor.fee}
                </span>
              </div>

              <button
                type="button"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-4 text-base font-bold text-white shadow-md transition hover:bg-brand-dark"
              >
                Book Appointment
                <CalendarIcon />
              </button>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="mt-12 flex items-center justify-center gap-2">
          <button
            type="button"
            className="flex items-center gap-1 rounded-lg border border-line/30 px-4 py-2 text-base text-body transition hover:bg-surface"
          >
            <ChevronLeftIcon />
            Previous
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-lg bg-brand text-base font-bold text-white shadow-sm"
            >
              1
            </button>
            {[2, 3].map((page) => (
              <button
                key={page}
                type="button"
                className="flex size-10 items-center justify-center rounded-lg text-base font-semibold text-body transition hover:bg-surface"
              >
                {page}
              </button>
            ))}
            <span className="px-2 text-base text-muted">...</span>
            <button
              type="button"
              className="flex size-10 items-center justify-center rounded-lg text-base font-semibold text-body transition hover:bg-surface"
            >
              10
            </button>
          </div>
          <button
            type="button"
            className="flex items-center gap-1 rounded-lg border border-line/30 px-4 py-2 text-base text-body transition hover:bg-surface"
          >
            Next
            <ChevronRightIcon />
          </button>
        </div>
      </section>

      {/* Why choose AppointMed */}
      <section className="relative overflow-hidden bg-surface px-6 py-20 lg:py-28">
        <div
          className="pointer-events-none absolute -top-32 -left-32 size-[500px] rounded-full opacity-40 blur-3xl"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgba(52,223,183,0.25) 0%, rgba(0,107,86,0.08) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute -right-32 -bottom-32 size-[500px] rounded-full opacity-30 blur-3xl"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgba(52,223,183,0.2) 0%, rgba(0,107,86,0.1) 100%)",
          }}
        />

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-card/70 px-4 py-2 text-xs font-semibold tracking-[0.05em] text-brand uppercase backdrop-blur-sm">
              <BadgeCheckIcon />
              Why AppointMed
            </span>
            <h2 className="mt-6 text-4xl font-bold tracking-tight text-ink sm:text-5xl">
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
                      ? "bg-gradient-to-br from-brand to-brand-dark text-white shadow-2xl shadow-brand/30 md:-translate-y-4 md:scale-[1.03]"
                      : "border border-white/60 bg-card/70 text-ink shadow-sm backdrop-blur-md hover:border-brand/20 hover:shadow-xl hover:shadow-brand/10"
                  }`}
                >
                  {/* glow orb */}
                  <span
                    className={`pointer-events-none absolute -top-16 -right-16 size-48 rounded-full blur-3xl transition-opacity duration-500 ${
                      featured
                        ? "bg-brand-accent/30 opacity-100"
                        : "bg-brand-accent/20 opacity-0 group-hover:opacity-100"
                    }`}
                  />

                  {/* top accent bar */}
                  {!featured && (
                    <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-brand to-brand-accent transition-transform duration-500 group-hover:scale-x-100" />
                  )}

                  {/* watermark number */}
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

                  {/* icon with glowing ring */}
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
                          : "bg-gradient-to-br from-brand to-brand-accent text-white shadow-brand/25"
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
                    <span
                      className={`flex size-1.5 rounded-full ${
                        featured ? "bg-brand-accent" : "bg-brand-accent"
                      }`}
                    />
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
    </>
  );
};

export default Doctors;
