export function getDoctorMapsUrl(location) {
  if (!location) return null;

  const hasLatitude =
    location.latitude !== null && location.latitude !== undefined;
  const hasLongitude =
    location.longitude !== null && location.longitude !== undefined;
  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);
  if (
    hasLatitude &&
    hasLongitude &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude)
  ) {
    return (
      location.googleMapsUrl ||
      `https://www.google.com/maps?q=${latitude},${longitude}`
    );
  }
  return null;
}

export function getDoctorLocationLabel(location) {
  const address = location?.address?.trim();
  if (address) return address;
  return getDoctorMapsUrl(location) ? "View clinic location" : "";
}
