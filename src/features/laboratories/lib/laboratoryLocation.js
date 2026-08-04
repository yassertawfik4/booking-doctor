export function getLaboratoryMapsUrl(location) {
  if (!location) return null;
  const latitude = Number(location.latitude);
  const longitude = Number(location.longitude);
  if (
    location.latitude !== null &&
    location.latitude !== undefined &&
    location.longitude !== null &&
    location.longitude !== undefined &&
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

export function getLaboratoryLocationLabel(laboratory) {
  const address = laboratory?.location?.address?.trim() || laboratory?.address?.trim();
  return address || (getLaboratoryMapsUrl(laboratory?.location) ? "View laboratory location" : "");
}
