import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { Field, Select, TextInput } from "./FormFields";
import Modal from "./Modal";

export default function AdminDoctorEditModal({
  open,
  form,
  categories,
  error,
  isPending,
  title = "Edit doctor",
  formId = "doctor-edit-form",
  nameLabel = "Name",
  namePlaceholder,
  bioHint,
  bioPlaceholder,
  bioClassName = "w-full rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-brand",
  submitLabel = "Save",
  onClose,
  onChange,
  onSubmit,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="lg"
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
            form={formId}
            disabled={isPending}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
          >
            {submitLabel}
          </button>
        </>
      }
    >
      <form
        id={formId}
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Field label={nameLabel} required>
          <TextInput
            value={form.name}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                name: event.target.value,
              }))
            }
            placeholder={namePlaceholder}
          />
        </Field>
        <Field label="Category" required>
          <Select
            value={form.categoryId}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                categoryId: event.target.value,
              }))
            }
          >
            <option value="">Select…</option>
            {categories?.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Image" hint="JPEG, PNG, GIF, or WebP. Max 5 MB.">
            <div className="flex items-center gap-4">
              {form.imagePreview ? (
                <ImageOrFallback
                  src={form.imagePreview}
                  name={form.name}
                  alt="Preview"
                  className="size-16 rounded-full border border-line/20 object-cover"
                  fallbackClassName="size-16 rounded-full border border-line/20"
                />
              ) : (
                <span className="flex size-16 items-center justify-center rounded-full bg-brand/10 text-xl font-extrabold text-brand">
                  {form.name?.[0]?.toUpperCase() || "?"}
                </span>
              )}
              <label className="cursor-pointer rounded-lg border border-dashed border-line/40 bg-surface px-4 py-2 text-xs font-semibold text-body transition hover:border-brand/50 hover:bg-surface/80">
                Choose file
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      onChange((current) => ({
                        ...current,
                        imageFile: file,
                        imagePreview: URL.createObjectURL(file),
                      }));
                    }
                  }}
                />
              </label>
              {form.imagePreview ? (
                <button
                  type="button"
                  onClick={() =>
                    onChange((current) => ({
                      ...current,
                      imageFile: null,
                      imagePreview: "",
                    }))
                  }
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                >
                  Remove
                </button>
              ) : null}
            </div>
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Bio" hint={bioHint}>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(event) =>
                onChange((current) => ({
                  ...current,
                  bio: event.target.value,
                }))
              }
              placeholder={bioPlaceholder}
              className={bioClassName}
            />
          </Field>
        </div>
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
