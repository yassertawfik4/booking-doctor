import { useId, useMemo, useState } from "react";
import { CloseIcon, SearchIcon } from "../../../components/icons";

const EMPTY_DOCTORS = [];

export default function DoctorSearchFilter({
  doctors = EMPTY_DOCTORS,
  value,
  onChange,
  ariaLabel = "Search doctors by name",
}) {
  const listboxId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredDoctors = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return doctors;

    return doctors.filter((doctor) =>
      doctor.name?.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [doctors, query]);

  const selectDoctor = (doctor) => {
    setQuery(doctor.name);
    setOpen(false);
    onChange(doctor.id);
  };

  const clearSearch = () => {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
    onChange("");
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) =>
        Math.min(current + 1, filteredDoctors.length - 1),
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => Math.max(current - 1, 0));
      return;
    }

    if (event.key === "Enter" && open && filteredDoctors[activeIndex]) {
      event.preventDefault();
      selectDoctor(filteredDoctors[activeIndex]);
      return;
    }

    if (event.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          if (!value) setQuery("");
        }
      }}
    >
      <span className="pointer-events-none absolute inset-y-0 left-3 z-10 flex items-center text-muted [&>svg]:size-4">
        <SearchIcon />
      </span>
      <input
        type="search"
        role="combobox"
        aria-label={ariaLabel}
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={open}
        aria-activedescendant={
          open && filteredDoctors[activeIndex]
            ? `${listboxId}-${activeIndex}`
            : undefined
        }
        autoComplete="off"
        value={query}
        placeholder="All doctors"
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
          if (value) onChange("");
        }}
        onKeyDown={handleKeyDown}
        className="w-full rounded-xl border border-line bg-card py-2.5 pr-9 pl-10 text-sm text-ink outline-none placeholder:text-body focus:border-brand focus:ring-2 focus:ring-brand/10 [&::-webkit-search-cancel-button]:hidden"
      />

      {query ? (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Clear doctor search"
          onMouseDown={(event) => event.preventDefault()}
          onClick={clearSearch}
          className="absolute inset-y-0 right-2 z-10 my-auto flex size-7 items-center justify-center rounded-lg text-muted transition hover:bg-surface hover:text-ink"
        >
          <CloseIcon className="size-4" />
        </button>
      ) : null}

      {open ? (
        <div
          id={listboxId}
          role="listbox"
          className="absolute top-[calc(100%+0.375rem)] z-40 max-h-64 w-full overflow-y-auto rounded-xl border border-line/40 bg-card p-1.5 shadow-xl shadow-ink/10"
        >
          {filteredDoctors.length > 0 ? (
            filteredDoctors.map((doctor, index) => (
              <button
                id={`${listboxId}-${index}`}
                key={doctor.id}
                type="button"
                role="option"
                aria-selected={doctor.id === value}
                onMouseEnter={() => setActiveIndex(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectDoctor(doctor);
                }}
                className={
                  "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition " +
                  (index === activeIndex
                    ? "bg-surface text-ink"
                    : "text-body hover:bg-surface")
                }
              >
                <span className="truncate font-medium">{doctor.name}</span>
                {doctor.category?.name ? (
                  <span className="ml-3 truncate text-[11px] text-muted">
                    {doctor.category.name}
                  </span>
                ) : null}
              </button>
            ))
          ) : (
            <p className="px-3 py-4 text-center text-sm text-muted">
              No doctors found
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
