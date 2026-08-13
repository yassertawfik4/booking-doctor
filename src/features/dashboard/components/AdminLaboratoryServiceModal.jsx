import { Field, Select, Textarea, TextInput } from "./FormFields";
import Modal from "./Modal";

export default function AdminLaboratoryServiceModal({
  open,
  editing,
  form,
  error,
  isPending,
  onClose,
  onChange,
  onSubmit,
}) {
  const update = (field) => (event) =>
    onChange((current) => ({
      ...current,
      [field]:
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value,
    }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit laboratory service" : "Add laboratory service"}
      size="lg"
      footer={
        <>
          <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface">
            Cancel
          </button>
          <button type="submit" form="laboratory-service-form" disabled={isPending} className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-60">
            {isPending ? "Saving…" : editing ? "Save" : "Add service"}
          </button>
        </>
      }
    >
      <form id="laboratory-service-form" onSubmit={onSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field label="Service name" required>
            <TextInput required maxLength={160} value={form.name} onChange={update("name")} placeholder="Complete Blood Count" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Description" required>
            <Textarea required rows={3} maxLength={1000} value={form.description} onChange={update("description")} placeholder="Explain what the test measures and who it is for…" />
          </Field>
        </div>
        <Field label="Price (EGP)" hint="Optional — leave blank for on-request">
          <TextInput type="number" min="0" step="0.01" value={form.price} onChange={update("price")} placeholder="250.00" />
        </Field>
        <Field label="Discount %" hint="Optional">
          <TextInput type="number" min="0" max="100" step="1" value={form.discountPercent} onChange={update("discountPercent")} placeholder="10" />
        </Field>
        <Field label="Results turnaround" required>
          <TextInput required maxLength={100} value={form.turnaround} onChange={update("turnaround")} placeholder="Within 24 hours" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Preparation" required>
            <TextInput required maxLength={200} value={form.preparation} onChange={update("preparation")} placeholder="No fasting required" />
          </Field>
        </div>
        <Field label="Status">
          <Select value={form.status} onChange={update("status")}>
            <option value="ACTIVE">ACTIVE</option>
            <option value="DEACTIVATED">DEACTIVATED</option>
          </Select>
        </Field>
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">{error}</p>
        ) : null}
      </form>
    </Modal>
  );
}
