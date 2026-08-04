import {
  FlaskIcon,
  MapPinIcon,
  SearchIcon,
} from "../../../components/icons";
import Select from "../../../components/ui/Select";

export default function LaboratoriesSearchHero({
  search,
  city,
  cities,
  onSearchChange,
  onCityChange,
}) {
  return (
    <section id="laboratory-search" aria-labelledby="laboratory-directory-heading" className="relative overflow-hidden bg-surface">
      <div className="pointer-events-none absolute top-12 right-[8%] size-52 rounded-full border-[34px] border-brand/5" />
      <div className="pointer-events-none absolute -bottom-24 left-[12%] size-64 rounded-full bg-brand-accent/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-6 py-16 lg:py-16">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-card/80 px-4 py-2 text-xs font-bold tracking-[0.1em] text-brand uppercase shadow-sm">
            <FlaskIcon />
            Medical laboratories
          </span>
          <h1 id="laboratory-directory-heading" className="mt-6 text-5xl font-extrabold tracking-tight text-ink sm:text-6xl lg:text-7xl">
            Clear answers,{" "}
            <span className="animate-shine bg-gradient-to-r from-brand via-brand-accent to-brand bg-[length:200%_100%] bg-clip-text text-transparent">
              close to home.
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-body">
            Compare trusted laboratories, find the right test, and reserve a
            convenient visit with clear pricing and preparation guidance.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 rounded-3xl border border-line/15 bg-card p-6 shadow-[0_20px_45px_-20px_rgba(0,107,86,0.25)] md:grid-cols-[1fr_18rem]">
          <label className="flex flex-col gap-2">
            <span className="pl-1 text-xs font-semibold tracking-[0.05em] text-body uppercase">
              Laboratory or test
            </span>
            <span className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted [&>svg]:size-5">
                <SearchIcon />
              </span>
              <input
                id="laboratory-search-input"
                aria-label="Search by laboratory or test"
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder="Search CBC, thyroid, Alpha…"
                className="h-14 w-full rounded-2xl border border-line bg-card pr-4 pl-12 text-sm text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10 [&::-webkit-search-cancel-button]:hidden"
              />
            </span>
          </label>

          <label className="flex flex-col gap-2">
            <span className="pl-1 text-xs font-semibold tracking-[0.05em] text-body uppercase">
              City
            </span>
            <span className="relative">
              <span className="pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2 text-muted">
                <MapPinIcon className="size-5" />
              </span>
              <Select
                id="laboratory-city-filter"
                aria-label="Filter laboratories by city"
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
            </span>
          </label>
        </div>
      </div>
    </section>
  );
}
