import { MailIcon } from "../../../components/icons";

export default function CommunityCallout() {
  return (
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

          <form
            className="flex w-full max-w-md flex-1 flex-col gap-4"
            onSubmit={(e) => e.preventDefault()}
          >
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
  );
}
