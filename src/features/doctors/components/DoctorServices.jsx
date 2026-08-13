import {
  ArrowRightIcon,
  BadgeCheckIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { discountLabel, formatPrice } from "../../../lib/format";
import ServiceSlider from "../../../components/ui/ServiceSlider";

export default function DoctorServices({
  services,
  selectedServiceId,
  onSelect,
}) {
  return (
    <article id="doctor-services" aria-labelledby="doctor-services-heading" className="min-w-0 overflow-hidden rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <StethoscopeIcon />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Clinic services
          </p>
          <h2 id="doctor-services-heading" className="mt-1 text-xl font-bold text-ink">
            Services &amp; Offers
          </h2>
        </div>
      </div>

      {services.length === 0 ? (
        <p className="mt-6 text-sm text-body">
          This doctor has no listed services yet.
        </p>
      ) : (
        <ServiceSlider ariaLabel="Clinic services and offers">
          {services.map((service) => {
            const isSelected = selectedServiceId === service.id;
            const hasDiscount =
              typeof service.discountPercent === "number" &&
              service.discountPercent > 0;
            const hasPrice = typeof service.price === "number";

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
                {hasDiscount ? (
                  <span
                    className={
                      "absolute top-4 right-4 rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-[0.06em] uppercase " +
                      (isSelected
                        ? "bg-brand text-on-brand"
                        : "bg-brand/10 text-brand")
                    }
                  >
                    {discountLabel(service.discountPercent)}
                  </span>
                ) : null}

                <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-105">
                  <BadgeCheckIcon />
                </span>
                <h3 className="mt-4 pr-20 text-base font-bold text-ink">
                  {service.name}
                </h3>

                <div className="mt-auto pt-5">
                  <div className="flex items-end justify-between gap-4 border-t border-line/20 pt-4">
                    <div>
                      {hasDiscount && hasPrice ? (
                        <p className="text-[10px] text-muted line-through">
                          {formatPrice(service.price)}
                        </p>
                      ) : null}
                      <p className="mt-0.5 text-lg font-extrabold text-brand">
                        {hasPrice
                          ? formatPrice(service.finalPrice ?? service.price)
                          : hasDiscount
                            ? "Discount available"
                            : "Price on request"}
                      </p>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs font-bold text-brand">
                      {isSelected ? "Selected" : "Select offer"}
                      <ArrowRightIcon />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </ServiceSlider>
      )}
    </article>
  );
}
