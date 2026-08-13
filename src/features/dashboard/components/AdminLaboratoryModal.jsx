import { lazy, Suspense } from "react";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import Loader from "../../../components/ui/Loader";
import { Field, Select, Textarea, TextInput } from "./FormFields";
import Modal from "./Modal";
import { ClockIcon } from "../../../components/icons";
import { LABORATORY_WEEKDAYS } from "../../laboratories/lib/bookingHours";

const TONES = ["emerald", "teal", "mint", "ocean", "sage", "forest"];
const DoctorLocationMapPicker = lazy(() => import("./DoctorLocationMapPicker"));

export default function AdminLaboratoryModal({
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
    onChange((current) => ({ ...current, [field]: event.target.value }));

  const toggleWorkingDay = (day) => {
    onChange((current) => ({
      ...current,
      workingDays: current.workingDays.includes(day)
        ? current.workingDays.filter((item) => item !== day)
        : LABORATORY_WEEKDAYS.filter(
            (item) => item.value === day || current.workingDays.includes(item.value),
          ).map((item) => item.value),
    }));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit laboratory" : "Add laboratory"}
      size="xl"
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
            form="laboratory-form"
            disabled={isPending}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-60"
          >
            {isPending ? "Saving…" : editing ? "Save changes" : "Create laboratory"}
          </button>
        </>
      }
    >
      <form
        id="laboratory-form"
        onSubmit={onSubmit}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <p className="mb-1 text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Identity
          </p>
        </div>
        <Field label="Laboratory name" required>
          <TextInput required maxLength={160} value={form.name} onChange={update("name")} placeholder="Alpha Diagnostics" />
        </Field>
        <Field label="Short name" hint="Up to 10 characters" required>
          <TextInput required maxLength={10} value={form.shortName} onChange={update("shortName")} placeholder="ALPHA" />
        </Field>
        <Field label="Phone number" required>
          <TextInput required type="tel" maxLength={50} value={form.phone} onChange={update("phone")} placeholder="+20 2 1234 5678" />
        </Field>
        <Field label="Brand tone" required>
          <Select value={form.tone} onChange={update("tone")}>
            {TONES.map((tone) => <option key={tone} value={tone}>{tone}</option>)}
          </Select>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Laboratory image" hint="JPEG, PNG, GIF, or WebP. Max 5 MB.">
            <div className="flex items-center gap-4 rounded-2xl border border-line/20 bg-surface/45 p-3">
              <ImageOrFallback
                src={form.imagePreview}
                name={form.name}
                alt="Laboratory image preview"
                className="size-20 rounded-xl object-cover"
                fallbackClassName="size-20 rounded-xl"
              />
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer rounded-lg border border-dashed border-line/40 bg-card px-4 py-2 text-xs font-semibold text-body transition hover:border-brand/50 hover:bg-brand/5">
                  Choose image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      onChange((current) => ({
                        ...current,
                        imageFile: file,
                        imagePreview: URL.createObjectURL(file),
                      }));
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
                        imagePreview: current.existingImageUrl || "",
                      }))
                    }
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                  >
                    Reset selection
                  </button>
                ) : null}
              </div>
            </div>
          </Field>
        </div>

        <div className="mt-2 border-t border-line/20 pt-4 sm:col-span-2">
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">Location</p>
        </div>
        <Field label="City" required>
          <TextInput required maxLength={100} value={form.city} onChange={update("city")} placeholder="Cairo" />
        </Field>
        <Field label="Area" required>
          <TextInput required maxLength={160} value={form.area} onChange={update("area")} placeholder="Nasr City" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Full address" hint="This address appears in the public laboratory profile." required>
            <TextInput required maxLength={500} value={form.address} onChange={update("address")} placeholder="15 Tahrir Square, Cairo, Egypt" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Suspense
            fallback={
              <div className="flex h-72 items-center justify-center rounded-2xl border border-line/30 bg-surface">
                <Loader />
              </div>
            }
          >
            <DoctorLocationMapPicker
              latitude={form.latitude}
              longitude={form.longitude}
              locationName="laboratory"
              onPick={(latitude, longitude) =>
                onChange((current) => ({
                  ...current,
                  latitude: latitude.toFixed(7),
                  longitude: longitude.toFixed(7),
                }))
              }
              onClear={() =>
                onChange((current) => ({
                  ...current,
                  latitude: "",
                  longitude: "",
                }))
              }
            />
          </Suspense>
        </div>

        <div className="mt-2 border-t border-line/20 pt-4 sm:col-span-2">
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">Public profile</p>
        </div>
        <div className="sm:col-span-2">
          <div className="rounded-2xl border border-brand/15 bg-brand/5 p-4">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-xl bg-card text-brand shadow-sm">
                <ClockIcon />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">Operating schedule</p>
                <p className="text-[11px] text-body">Patients can reserve only on selected days.</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-7" aria-label="Laboratory working days">
              {LABORATORY_WEEKDAYS.map((day) => {
                const selected = form.workingDays.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleWorkingDay(day.value)}
                    className={`rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                      selected
                        ? "border-brand bg-brand text-on-brand shadow-sm"
                        : "border-line/40 bg-card text-body hover:border-brand/35 hover:text-brand"
                    }`}
                  >
                    {day.short}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Opens at" required>
                <TextInput required type="time" value={form.opensAt} onChange={update("opensAt")} />
              </Field>
              <Field label="Closes at" required>
                <TextInput required type="time" value={form.closesAt} onChange={update("closesAt")} />
              </Field>
            </div>
          </div>
        </div>
        <Field label="Accreditation" required>
          <TextInput required maxLength={160} value={form.accreditation} onChange={update("accreditation")} placeholder="ISO 15189 Accredited" />
        </Field>
        <Field label="Typical turnaround" required>
          <TextInput required maxLength={160} value={form.turnaround} onChange={update("turnaround")} placeholder="Results within 24 hours" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="About" hint="Up to 2000 characters" required>
            <Textarea required rows={4} maxLength={2000} value={form.about} onChange={update("about")} placeholder="Describe the laboratory, its clinical focus, and patient experience…" />
          </Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Facilities" hint="Enter one facility per line" required>
            <Textarea required rows={4} value={form.facilitiesText} onChange={update("facilitiesText")} placeholder={"Home sample collection\nWheelchair access\nDigital reports"} />
          </Field>
        </div>
        {editing ? (
          <Field label="Status">
            <Select value={form.status} onChange={update("status")}>
              <option value="ACTIVE">ACTIVE</option>
              <option value="DEACTIVATED">DEACTIVATED</option>
            </Select>
          </Field>
        ) : null}
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
            {error}
          </p>
        ) : null}
      </form>
    </Modal>
  );
}
