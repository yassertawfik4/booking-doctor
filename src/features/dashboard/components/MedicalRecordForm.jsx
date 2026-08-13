import {
  LinkIcon,
  PlusIcon,
  TrashIcon,
} from "../../../components/icons";
import { Field, Textarea } from "./FormFields";

export default function MedicalRecordForm({
  form,
  readOnly,
  cannotCreate,
  hasRecord,
  isNew,
  error,
  isPending,
  onChange,
  onUpdateUrl,
  onRemoveUrl,
  onAddUrl,
  onUploadImage,
  isUploadingImage = false,
  onCancel,
  onSubmit,
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-line/25 bg-card p-5 shadow-sm"
    >
      <Field
        label="Clinical notes"
        hint={readOnly ? "" : "Up to 10,000 characters"}
      >
        <Textarea
          rows={8}
          disabled={readOnly}
          value={form.notes}
          onChange={(event) =>
            onChange((current) => ({
              ...current,
              notes: event.target.value,
            }))
          }
          placeholder="Diagnosis, treatment plan, observations…"
        />
      </Field>

      <div>
        <p className="mb-2 text-xs font-semibold tracking-[0.05em] text-body uppercase">
          Attachments
        </p>
        <div className="space-y-2">
          {form.attachmentUrls.map((url, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="text-muted">
                <LinkIcon className="size-4" />
              </span>
              <input
                // Uploaded files use an application-relative path (for example,
                // /uploads/laboratory-records/<id>.webp), which is valid for the
                // API but rejected by the browser's native URL input validation.
                type="text"
                inputMode="url"
                disabled={readOnly}
                value={url}
                onChange={(event) => onUpdateUrl(index, event.target.value)}
                placeholder="https://example.com/lab-result.pdf"
                className="flex-1 rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-brand disabled:bg-surface"
              />
              {!readOnly ? (
                <button
                  type="button"
                  onClick={() => onRemoveUrl(index)}
                  className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                  aria-label="Remove"
                >
                  <TrashIcon />
                </button>
              ) : null}
            </div>
          ))}
          {!readOnly ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onAddUrl}
                className="inline-flex items-center gap-1 rounded-lg border border-line/30 bg-card px-3 py-1.5 text-xs font-semibold text-body transition hover:bg-surface"
              >
                <PlusIcon />
                Add URL
              </button>
              {onUploadImage ? (
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-brand/25 bg-brand/5 px-3 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand/10">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="sr-only"
                    disabled={isUploadingImage}
                    onChange={(event) => {
                      const [file] = event.target.files || [];
                      if (file) onUploadImage(file);
                      event.target.value = "";
                    }}
                  />
                  {isUploadingImage ? "Uploading image…" : "Upload image"}
                </label>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      ) : null}

      {!readOnly && !cannotCreate ? (
        <div className="flex items-center justify-end gap-2">
          {hasRecord ? (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
            >
              Cancel
            </button>
          ) : null}
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-60"
          >
            {isPending
              ? "Saving…"
              : isNew
                ? "Create record"
                : "Save changes"}
          </button>
        </div>
      ) : null}
    </form>
  );
}
