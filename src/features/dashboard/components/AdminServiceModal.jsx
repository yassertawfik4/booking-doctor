import { Field, Select, TextInput } from "./FormFields";
import Modal from "./Modal";

export default function AdminServiceModal({
  open,
  editingService,
  form,
  error,
  isPending,
  onClose,
  onChange,
  onSubmit,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingService ? "Edit service" : "Add service"}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="service-form"
            disabled={isPending}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-60"
          >
            {editingService ? "Save" : "Add"}
          </button>
        </>
      }
    >
      <form
        id="service-form"
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <Field label="Name" required>
            <TextInput
              value={form.name}
              onChange={(event) =>
                onChange((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="Consultation"
            />
          </Field>
        </div>
        <Field label="Price" hint="Optional — leave blank for on-request">
          <TextInput
            type="number"
            min="0"
            step="0.01"
            value={form.price}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                price: event.target.value,
              }))
            }
            placeholder="150.00"
          />
        </Field>
        <Field label="Discount %" hint="Optional — works with or without price">
          <TextInput
            type="number"
            min="0"
            max="100"
            value={form.discountPercent}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                discountPercent: event.target.value,
              }))
            }
            placeholder="10"
          />
        </Field>
        <Field label="Status">
          <Select
            value={form.status}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                status: event.target.value,
              }))
            }
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="DEACTIVATED">DEACTIVATED</option>
          </Select>
        </Field>
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
