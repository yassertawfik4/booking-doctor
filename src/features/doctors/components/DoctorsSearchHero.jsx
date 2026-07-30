import {
  ChevronDownIcon,
  SearchIcon,
  StethoscopeIcon,
} from "../../../components/icons";

export default function DoctorsSearchHero({
  search,
  categoryId,
  categories,
  categoriesLoading,
  onSearchChange,
  onCategoryChange,
  onSearch,
}) {
  return (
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

        <div className="mt-10 grid grid-cols-1 gap-4 rounded-3xl bg-card p-6 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] md:grid-cols-[1fr_18rem_auto] md:items-end">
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
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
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
                value={categoryId}
                onChange={(event) => onCategoryChange(event.target.value)}
              >
                <option value="">All Specialties</option>
                {categoriesLoading ? (
                  <option value="" disabled>
                    Loading…
                  </option>
                ) : null}
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-gray-500">
                <ChevronDownIcon />
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onSearch}
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand px-10 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark"
          >
            Search
            <SearchIcon />
          </button>
        </div>
      </div>
    </section>
  );
}
