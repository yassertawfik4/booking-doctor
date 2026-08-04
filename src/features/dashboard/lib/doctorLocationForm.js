export const EMPTY_DOCTOR_LOCATION_FIELDS = {
  city: "",
  area: "",
  address: "",
  latitude: "",
  longitude: "",
};

export function doctorLocationFields(doctor) {
  return {
    city: doctor?.location?.city || "",
    area: doctor?.location?.area || "",
    address: doctor?.location?.address || "",
    latitude: doctor?.location?.latitude ?? "",
    longitude: doctor?.location?.longitude ?? "",
  };
}

export function parseDoctorLocation(form) {
  const city = form.city?.trim() || "";
  const area = form.area?.trim() || "";
  const address = form.address?.trim() || "";
  const latitudeInput = String(form.latitude ?? "").trim();
  const longitudeInput = String(form.longitude ?? "").trim();
  const hasLatitude = latitudeInput !== "";
  const hasLongitude = longitudeInput !== "";

  if (!city) {
    return {
      error: "Clinic city is required.",
      location: null,
    };
  }

  if (!area) {
    return {
      error: "Clinic area is required.",
      location: null,
    };
  }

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
      location: { city, area, address, latitude: null, longitude: null },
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
    location: { city, area, address, latitude, longitude },
  };
}
