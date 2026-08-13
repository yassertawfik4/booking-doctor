import {
  EditIcon,
  PlusIcon,
  ShieldBanIcon,
  TrashIcon,
} from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import { discountLabel, formatPrice } from "../../../lib/format";
import EmptyState from "./EmptyState";

function servicePricingSummary(service) {
  const hasPrice = typeof service.price === "number";
  const hasDiscount =
    typeof service.discountPercent === "number" && service.discountPercent > 0;
  const parts = [hasPrice ? formatPrice(service.price) : "Price on request"];

  if (hasDiscount) {
    parts.push(
      hasPrice
        ? `${discountLabel(service.discountPercent)} → ${formatPrice(service.finalPrice)}`
        : discountLabel(service.discountPercent),
    );
  }
  parts.push(service.status);
  return parts.join(" • ");
}

export default function AdminDoctorServices({
  services,
  isLoading,
  onCreate,
  onEdit,
  onDeactivate,
  onDelete,
}) {
  return (
    <article className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm lg:col-span-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
            Catalog
          </p>
          <h2 className="mt-1 text-lg font-bold text-ink">Services</h2>
        </div>
        <button
          type="button"
          onClick={onCreate}
          className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-1.5 text-xs font-bold text-on-brand"
        >
          <PlusIcon />
          Add service
        </button>
      </div>

      {isLoading ? (
        <Loader />
      ) : services.length === 0 ? (
        <EmptyState
          title="No services"
          description="Add a service to start showing prices and offers on the public page."
        />
      ) : (
        <ul className="mt-4 divide-y divide-line/15">
          {services.map((service) => (
            <li
              key={service.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {service.name}
                </p>
                <p className="text-[11px] text-muted">
                  {servicePricingSummary(service)}
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEdit(service)}
                  className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                >
                  <EditIcon />
                </button>
                {service.status === "ACTIVE" ? (
                  <button
                    type="button"
                    onClick={() => onDeactivate(service)}
                    className="rounded-lg p-1.5 text-body transition hover:bg-amber-50 hover:text-amber-600"
                    title="Deactivate"
                  >
                    <ShieldBanIcon />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => onDelete(service)}
                  className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                  title="Delete"
                >
                  <TrashIcon />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
