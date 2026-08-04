import {
  ArrowRightIcon,
  BadgeCheckIcon,
  FlaskIcon,
} from "../../../components/icons";
import { discountLabel, formatPrice } from "../../../lib/format";
import ServiceSlider from "../../../components/ui/ServiceSlider";

export default function LaboratoryServices({
  services,
  selectedServiceId,
  onSelect,
}) {
  return (
    <article id="laboratory-services" aria-labelledby="laboratory-services-heading" className="min-w-0 overflow-hidden rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <FlaskIcon className="size-6" />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Laboratory services
          </p>
          <h2 id="laboratory-services-heading" className="mt-1 text-xl font-bold text-ink">Tests &amp; health packages</h2>
        </div>
      </div>

      <ServiceSlider ariaLabel="Laboratory tests and health packages">
        {services.map((service) => {
          const isSelected = selectedServiceId === service.id;

          return (
            <button
              key={service.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(service)}
              className={
                "group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 " +
                (isSelected
                  ? "border-brand bg-brand/5 shadow-md shadow-brand/10 ring-1 ring-brand/15"
                  : "border-line/25 bg-page hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-lg")
              }
            >
              {discountLabel(service.discountPercent) ? (
                <span className="absolute top-4 right-4 rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-extrabold tracking-[0.07em] text-amber-800 uppercase">
                  {discountLabel(service.discountPercent)}
                </span>
              ) : null}
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <BadgeCheckIcon />
              </span>
              <h3 className="mt-4 pr-16 text-base font-bold text-ink">{service.name}</h3>
              <p className="mt-2 text-xs leading-5 text-body">{service.description}</p>

              <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-line/20 pt-4 text-[11px]">
                <div>
                  <dt className="text-muted">Preparation</dt>
                  <dd className="mt-1 font-semibold text-ink">{service.preparation}</dd>
                </div>
                <div>
                  <dt className="text-muted">Results</dt>
                  <dd className="mt-1 font-semibold text-ink">{service.turnaround}</dd>
                </div>
              </dl>

              <div className="mt-auto flex items-end justify-between gap-4 pt-5">
                <p className="text-lg font-extrabold text-brand">
                  {service.price === null || service.price === undefined
                    ? "Price on request"
                    : formatPrice(service.price, { whole: true })}
                </p>
                <span className="flex items-center gap-1.5 text-xs font-bold text-brand">
                  {isSelected ? "Selected" : "Select test"}
                  <ArrowRightIcon />
                </span>
              </div>
            </button>
          );
        })}
      </ServiceSlider>
    </article>
  );
}
