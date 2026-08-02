export const EMPTY_DOCTOR_LOCATION_FIELDS = {
  address: "",
  latitude: "",
  longitude: "",
};

export function doctorLocationFields(doctor) {
  return {
    address: doctor?.location?.address || "",
    latitude: doctor?.location?.latitude ?? "",
    longitude: doctor?.location?.longitude ?? "",
  };
}

export function parseDoctorLocation(form) {
  const address = form.address?.trim() || "";
  const latitudeInput = String(form.latitude ?? "").trim();
  const longitudeInput = String(form.longitude ?? "").trim();
  const hasLatitude = latitudeInput !== "";
  const hasLongitude = longitudeInput !== "";

  if (!address) {
    return {
      error: "Clinic address is required.",
      location: null,
    };
  }

  if (hasLatitude !== hasLongitude) {
    return {
      error: "Latitude and longitude must be entered together.",
      location: null,
    };
  }

  if (!hasLatitude) {
    return {
      error: "",
      location: { address, latitude: null, longitude: null },
    };
  }

  const latitude = Number(latitudeInput);
  const longitude = Number(longitudeInput);
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    return {
      error: "Latitude must be a number between -90 and 90.",
      location: null,
    };
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return {
      error: "Longitude must be a number between -180 and 180.",
      location: null,
    };
  }

  return {
    error: "",
    location: { address, latitude, longitude },
  };
}
