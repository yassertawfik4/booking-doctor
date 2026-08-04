import { MapPinIcon, SearchIcon, StethoscopeIcon } from "../../../components/icons";
import Select from "../../../components/ui/Select";

export default function DoctorsSearchHero({
  search,
  categoryId,
  city,
  categories,
  cities,
  categoriesLoading,
  onSearchChange,
  onCategoryChange,
  onCityChange,
  onSearch,
}) {
  return (
    <section
      id="doctor-search"
      aria-labelledby="doctor-directory-heading"
      className="bg-surface"
    >
      <div className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <div className="max-w-3xl">
          <h1 id="doctor-directory-heading" className="text-5xl font-bold tracking-tight text-ink sm:text-6xl lg:text-7xl">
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

        <form
          role="search"
          aria-label="Search doctors"
          onSubmit={(event) => {
            event.preventDefault();
            onSearch();
          }}
          className="mt-10 grid grid-cols-1 gap-4 rounded-3xl bg-card p-6 shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)] lg:grid-cols-[minmax(0,1fr)_12rem_12rem_auto] lg:items-end"
        >
          <div className="flex flex-col gap-2">
            <label htmlFor="doctor-search-input" className="pl-1 text-xs font-semibold tracking-[0.05em] text-body uppercase">
              Doctor or location
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray-500">
                <SearchIcon />
              </span>
              <input
                id="doctor-search-input"
                type="text"
                placeholder="Doctor name, clinic address, or area..."
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                className="h-14 w-full rounded-2xl border border-line bg-card pr-4 pl-12 text-sm text-ink placeholder-gray-500 outline-none focus:border-brand"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="doctor-city-filter" className="pl-1 text-xs font-semibold tracking-[0.05em] text-body uppercase">
              City
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2 text-gray-500">
                <MapPinIcon className="size-5" />
              </span>
              <Select
                id="doctor-city-filter"
                className="h-14 rounded-2xl pr-10 pl-12"
                value={city}
                onChange={(event) => onCityChange(event.target.value)}
              >
                <option value="">All cities</option>
                {cities.map((cityOption) => (
                  <option key={cityOption} value={cityOption}>
                    {cityOption}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="doctor-specialty-filter" className="pl-1 text-xs font-semibold tracking-[0.05em] text-body uppercase">
              Specialty
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-gray-500">
                <StethoscopeIcon />
              </span>
              <Select
                id="doctor-specialty-filter"
                className="h-14 rounded-2xl pr-10 pl-12"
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
              </Select>
            </div>
          </div>

          <button
            type="submit"
            className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand px-10 text-sm font-bold text-white shadow-lg shadow-brand/25 transition hover:bg-brand-dark"
          >
            Search
            <SearchIcon />
          </button>
        </form>
      </div>
    </section>
  );
}
