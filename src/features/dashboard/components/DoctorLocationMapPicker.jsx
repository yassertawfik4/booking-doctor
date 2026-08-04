import { useEffect, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { MapPinIcon } from "../../../components/icons";

const DEFAULT_CENTER = [30.0444, 31.2357];

function MapInteraction({ position, onPick }) {
  const map = useMap();

  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });

  const latitude = position?.[0];
  const longitude = position?.[1];
  useEffect(() => {
    if (latitude === undefined || longitude === undefined) return;
    map.panTo([latitude, longitude], { animate: true });
  }, [latitude, longitude, map]);

  return position ? (
    <CircleMarker
      center={position}
      radius={9}
      pathOptions={{
        color: "#ffffff",
        fillColor: "#007f68",
        fillOpacity: 1,
        opacity: 1,
        weight: 4,
      }}
    />
  ) : null;
}

export default function DoctorLocationMapPicker({
  latitude,
  longitude,
  onPick,
  onClear,
  locationName = "clinic",
}) {
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState("");
  const parsedLatitude = Number(latitude);
  const parsedLongitude = Number(longitude);
  const hasPosition =
    latitude !== "" &&
    longitude !== "" &&
    Number.isFinite(parsedLatitude) &&
    Number.isFinite(parsedLongitude);
  const position = hasPosition ? [parsedLatitude, parsedLongitude] : null;

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Your browser does not support location access.");
      return;
    }

    setIsLocating(true);
    setLocationError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        onPick(coords.latitude, coords.longitude);
        setIsLocating(false);
      },
      () => {
        setLocationError(
          "We could not access your location. Allow location permission or click the map instead.",
        );
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line/30 bg-surface">
      <div className="flex flex-col gap-3 border-b border-line/20 bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold text-ink">
            Place the {locationName} pin
            <span className="ml-2 rounded-full bg-surface px-2 py-0.5 text-[9px] font-bold tracking-[0.06em] text-muted uppercase">
              Optional
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-muted">
            Click anywhere on the map to select the exact entrance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={useCurrentLocation}
            disabled={isLocating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-brand/20 bg-brand/5 px-3 py-2 text-xs font-bold text-brand transition hover:border-brand/40 hover:bg-brand/10 disabled:cursor-wait disabled:opacity-60"
          >
            <MapPinIcon className="size-3.5" />
            {isLocating ? "Locating…" : "Use my location"}
          </button>
          {hasPosition ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-body transition hover:bg-surface hover:text-red-600"
            >
              Clear pin
            </button>
          ) : null}
        </div>
      </div>

      <div className="relative isolate h-72 bg-[#e7eee9]">
        <MapContainer
          center={position || DEFAULT_CENTER}
          zoom={position ? 15 : 11}
          scrollWheelZoom={false}
          className="size-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapInteraction position={position} onPick={onPick} />
        </MapContainer>
        {!hasPosition ? (
          <div className="pointer-events-none absolute inset-x-4 bottom-4 z-[500] mx-auto max-w-xs rounded-xl border border-white/70 bg-white/90 px-3 py-2 text-center text-xs font-semibold text-slate-700 shadow-lg backdrop-blur">
            Click the map to drop the {locationName} pin
          </div>
        ) : null}
      </div>

      <div className="flex min-h-11 flex-col gap-1 border-t border-line/20 bg-card px-4 py-3 text-[11px] sm:flex-row sm:items-center sm:justify-between">
        {hasPosition ? (
          <>
            <span className="font-semibold text-brand">
              {locationName[0].toUpperCase() + locationName.slice(1)} pin selected
            </span>
            <span className="font-mono text-muted">
              {parsedLatitude.toFixed(6)}, {parsedLongitude.toFixed(6)}
            </span>
          </>
        ) : (
          <span className="text-muted">No precise pin selected yet.</span>
        )}
      </div>
      {locationError ? (
        <p className="border-t border-red-100 bg-red-50 px-4 py-2 text-[11px] text-red-700">
          {locationError}
        </p>
      ) : null}
    </div>
  );
}
