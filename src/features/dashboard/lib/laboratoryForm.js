import { DEFAULT_LABORATORY_WORKING_DAYS } from "../../laboratories/lib/bookingHours";

export const EMPTY_LABORATORY_FORM = {
  name: "",
  shortName: "",
  city: "",
  area: "",
  address: "",
  latitude: "",
  longitude: "",
  imageFile: null,
  imagePreview: "",
  existingImageUrl: "",
  phone: "",
  accreditation: "",
  turnaround: "",
  workingDays: DEFAULT_LABORATORY_WORKING_DAYS,
  opensAt: "10:00",
  closesAt: "20:00",
  tone: "emerald",
  about: "",
  facilitiesText: "",
  status: "ACTIVE",
};

export function laboratoryPayload(form, includeStatus = false) {
  const facilities = form.facilitiesText
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
  const requiredText = [
    form.name,
    form.shortName,
    form.city,
    form.area,
    form.address,
    form.phone,
    form.accreditation,
    form.turnaround,
    form.about,
  ];
  if (requiredText.some((value) => !value.trim()) || facilities.length === 0) {
    return {
      error: "Complete all required fields and add at least one facility.",
    };
  }
  if (!form.workingDays.length) {
    return { error: "Select at least one laboratory working day." };
  }
  if (!form.opensAt || !form.closesAt || form.opensAt >= form.closesAt) {
    return { error: "Closing time must be later than opening time." };
  }
  const latitudeProvided = form.latitude !== "";
  const longitudeProvided = form.longitude !== "";
  if (latitudeProvided !== longitudeProvided) {
    return { error: "Select both map coordinates or clear both." };
  }
  const latitude = Number(form.latitude);
  const longitude = Number(form.longitude);
  if (
    latitudeProvided &&
    (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)
  ) {
    return { error: "Latitude must be between -90 and 90." };
  }
  if (
    longitudeProvided &&
    (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)
  ) {
    return { error: "Longitude must be between -180 and 180." };
  }
  const payload = {
    name: form.name.trim(),
    shortName: form.shortName.trim(),
    city: form.city.trim(),
    area: form.area.trim(),
    address: form.address.trim(),
    phone: form.phone.trim(),
    accreditation: form.accreditation.trim(),
    turnaround: form.turnaround.trim(),
    workingDays: form.workingDays,
    opensAt: form.opensAt,
    closesAt: form.closesAt,
    tone: form.tone,
    about: form.about.trim(),
    facilities,
    imageFile: form.imageFile || undefined,
    ...(latitudeProvided
      ? { latitude, longitude }
      : includeStatus
        ? { latitude: null, longitude: null }
        : {}),
  };
  if (includeStatus) payload.status = form.status;
  return { payload };
}
