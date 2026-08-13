import { Field, TextInput } from "./FormFields";
import Modal from "./Modal";

export default function AdminSlotModal({
  open,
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
      title="Add slot"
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
            form="slot-form"
            disabled={isPending}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-60"
          >
            {isPending ? "Saving…" : "Add slot"}
          </button>
        </>
      }
    >
      <form
        id="slot-form"
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="sm:col-span-3">
          <Field label="Date" required>
            <TextInput
              type="date"
              value={form.date}
              onChange={(event) =>
                onChange((current) => ({
                  ...current,
                  date: event.target.value,
                }))
              }
            />
          </Field>
        </div>
        <Field label="Start time" required>
          <TextInput
            type="time"
            value={form.startTime}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                startTime: event.target.value,
              }))
            }
          />
        </Field>
        <Field label="End time" required>
          <TextInput
            type="time"
            value={form.endTime}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                endTime: event.target.value,
              }))
            }
          />
        </Field>
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-3">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
