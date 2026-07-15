import {
  BadgeCheckIcon,
  CalendarCheckIcon,
  StarFillIcon,
  MailIcon,
  ArrowRightIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from "../../../components/icons";
import heroConsultation from "../../../assets/home/hero-consultation.png";
import doctorMichaelChen from "../../../assets/home/doctor-michael-chen.jpg";
import doctorSarahJohnson from "../../../assets/home/doctor-sarah-johnson.jpg";
import doctorElenaRodriguez from "../../../assets/home/doctor-elena-rodriguez.jpg";
import doctorJamesWilson from "../../../assets/home/doctor-james-wilson.jpg";

const trustStats = [
  { value: "500+", label: "Specialists" },
  { value: "12k+", label: "Happy Patients" },
  { value: "4.9/5", label: "Patient Rating" },
];

const doctors = [
  {
    image: doctorMichaelChen,
    specialty: "Cardiology",
    name: "Dr. Michael Chen",
    rating: "4.9",
    reviews: 124,
    fee: "300 EGP",
  },
  {
    image: doctorSarahJohnson,
    specialty: "Pediatrics",
    name: "Dr. Sarah Johnson",
    rating: "4.8",
    reviews: 89,
    fee: "250 EGP",
  },
  {
    image: doctorElenaRodriguez,
    specialty: "Neurology",
    name: "Dr. Elena Rodriguez",
    rating: "5.0",
    reviews: 56,
    fee: "450 EGP",
  },
  {
    image: doctorJamesWilson,
    specialty: "Mental Health",
    name: "Dr. James Wilson",
    rating: "4.7",
    reviews: 210,
    fee: "350 EGP",
  },
];

const Home = () => {
  return (
    <>
      <section className="relative overflow-hidden bg-page">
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

            <h1 className="text-5xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-6xl">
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
              intuitive platform. Book appointments in seconds and manage
              your medical history with absolute precision.
            </p>

            <div className="flex flex-nowrap items-center gap-3 pt-2 sm:gap-4">
              <a
                href="#featured-doctors"
                className="group flex h-12 shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-xs font-bold tracking-[0.035em] whitespace-nowrap text-white shadow-lg shadow-brand/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-xl hover:shadow-brand/30 sm:h-14 sm:px-6 sm:text-sm"
              >
                Book Now
                <ArrowRightIcon className="transition-transform duration-300 group-hover:translate-x-1" />
              </a>
              <a
                href="tel:+201000000000"
                className="group flex h-12 shrink-0 items-center gap-2 rounded-xl border border-line/50 bg-card px-3 transition-all duration-300 hover:border-brand/30 hover:bg-surface sm:h-14 sm:gap-2.5 sm:px-5"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-110 sm:size-8">
                  <PhoneIcon />
                </span>
                <span className="flex flex-col text-left">
                  <span className="text-[10px] font-medium text-body sm:text-[11px]">
                    24/7 Support
                  </span>
                  <span className="text-xs font-bold tracking-[0.02em] whitespace-nowrap text-ink sm:text-sm">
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
                  <span className="font-bold text-ink">4.9</span> from
                  12k+ patients
                </span>
              </span>
            </div>
          </div>

          <div className="relative hidden flex-1 items-center justify-center px-6 py-10 lg:flex lg:py-0">
            <div className="aspect-[4/5] w-full max-w-md overflow-hidden rounded-[40px] shadow-[0_0_0_8px_rgba(255,255,255,0.5),0_25px_50px_-12px_rgba(0,0,0,0.25)]">
              <img
                src={heroConsultation}
                alt="Doctor consulting with a patient"
                className="size-full object-cover"
              />
            </div>

            <div className="absolute -bottom-6 left-0 hidden max-w-[240px] items-center gap-4 rounded-2xl border border-white/30 bg-card/70 p-4 shadow-xl backdrop-blur-md sm:-left-12 lg:flex">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-accent">
                <CalendarCheckIcon />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">
                  Available Today
                </p>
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
              <p className="text-xs font-bold text-ink">
                Trusted by Thousands
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-6 text-center sm:grid-cols-3">
          {trustStats.map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-bold text-brand sm:text-4xl">
                {stat.value}
              </p>
              <p className="mt-2 text-sm text-body">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="featured-doctors"
        className="mx-auto max-w-7xl px-6 py-16 lg:py-24"
      >
        <div className="mb-12 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-ink">
              Featured Doctors
            </h2>
            <p className="mt-4 text-base text-body">
              We partner with board-certified physicians who prioritize
              patient experience and clinical excellence. Filter by specialty
              or availability.
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 text-sm font-bold tracking-[0.035em] text-brand hover:underline"
          >
            See All
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((doctor) => (
            <div
              key={doctor.name}
              className="rounded-3xl border border-line/10 p-[17px]"
            >
              <div className="relative h-80 w-full overflow-hidden rounded-2xl">
                <img
                  src={doctor.image}
                  alt={doctor.name}
                  className="size-full object-cover"
                />
                <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-card/90 px-3 py-1 backdrop-blur-md">
                  <span className="size-1.5 rounded-full bg-brand" />
                  <span className="text-[10px] font-bold text-brand">
                    Available
                  </span>
                </span>
              </div>

              <div className="flex flex-col gap-1 px-2 pt-4">
                <p className="text-xs font-semibold text-brand">
                  {doctor.specialty}
                </p>
                <h3 className="text-lg font-bold text-ink">
                  {doctor.name}
                </h3>
                <div className="flex items-center gap-1">
                  <StarFillIcon />
                  <span className="text-xs font-semibold text-ink">
                    {doctor.rating} ({doctor.reviews} reviews)
                  </span>
                </div>

                <div className="flex items-center justify-between py-3">
                  <span className="text-xs font-semibold text-body">
                    Consultation Fee
                  </span>
                  <span className="text-base font-bold text-ink">
                    {doctor.fee}
                  </span>
                </div>

                <button
                  type="button"
                  className="w-full rounded-xl bg-surface py-3 text-sm font-bold tracking-[0.035em] text-brand transition hover:bg-line"
                >
                  View Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16 lg:pb-24">
        <div className="relative overflow-hidden rounded-[40px] bg-brand p-10 lg:p-20 dark:bg-brand-dark">
          <div
            className="pointer-events-none absolute -top-24 -right-24 size-[500px] rounded-full opacity-10 blur-3xl"
            style={{
              backgroundImage:
                "linear-gradient(135deg, rgba(52,223,183,0.2) 0%, rgba(0,107,86,0.1) 100%)",
            }}
          />

          <div className="relative flex flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
                Join our <span className="text-brand-accent">healthy</span>
                <br />
                community
              </h2>
              <p className="mt-4 text-lg text-white/90">
                Get exclusive medical insights, wellness tips, and platform
                updates delivered straight to your inbox every week.
              </p>
            </div>

            <form className="flex w-full max-w-md flex-1 flex-col gap-4">
              <div className="relative">
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="w-full rounded-2xl border border-white/30 bg-white/10 py-[1.1875rem] pr-6 pl-12 text-sm text-white placeholder-white/60 backdrop-blur-sm outline-none"
                />
                <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-white/60">
                  <MailIcon />
                </span>
              </div>
              <button
                type="submit"
                className="rounded-2xl bg-white py-4 text-sm font-bold tracking-[0.035em] text-brand shadow-lg transition hover:bg-white/90"
              >
                Subscribe Now
              </button>
              <p className="text-center text-[10px] text-white/60">
                By subscribing, you agree to our Privacy Policy and Terms of
                Service.
              </p>
            </form>
          </div>
        </div>
      </section>
    </>
  );
};

export default Home;
