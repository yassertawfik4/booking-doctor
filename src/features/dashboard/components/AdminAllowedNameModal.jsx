import { Field, Select, TextInput } from "./FormFields";
import Modal from "./Modal";
import { NAME_PARTS, joinFullName } from "../../../lib/fullName";

export default function AdminAllowedNameModal({
  open,
  editing,
  form,
  error,
  isPending,
  onClose,
  onChange,
  onSubmit,
}) {
  const wasUsed = editing?.status === "USED";
  const preview = joinFullName(form);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit allowed name" : "Allow a new name"}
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
            form="allowed-name-form"
            disabled={isPending}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-60"
          >
            {editing ? "Save" : "Create"}
          </button>
        </>
      }
    >
      <form
        id="allowed-name-form"
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        {NAME_PARTS.map(({ field, label, placeholder }) => (
          <Field key={field} label={label} required>
            <TextInput
              value={form[field]}
              onChange={(event) =>
                onChange((current) => ({
                  ...current,
                  [field]: event.target.value,
                }))
              }
              placeholder={placeholder}
            />
          </Field>
        ))}

        <p className="text-[11px] text-muted sm:col-span-2">
          {preview
            ? `This person must type: ${preview}`
            : "All four parts are required — this is the exact name the person must type to sign up."}
        </p>

        <Field
          label="Status"
          hint={
            wasUsed
              ? "Set back to ACTIVE to release this name for another account."
              : undefined
          }
        >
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
            {wasUsed ? <option value="USED">USED</option> : null}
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
