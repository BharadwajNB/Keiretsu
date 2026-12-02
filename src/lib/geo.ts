/**
 * Parses a PostGIS EWKB hex string (Point with SRID) into lat/lng.
 * Returns null if the value is missing or malformed.
 */
export function parseWkbPoint(wkbHex: string): { lat: number; lng: number } | null {
  if (!wkbHex || wkbHex.length < 50) return null;
  const xHex = wkbHex.slice(18, 34);
  const yHex = wkbHex.slice(34, 50);

  const hexToDouble = (hex: string) => {
    const bytes = new Uint8Array(hex.match(/[\da-f]{2}/gi)!.map(h => parseInt(h, 16)));
    const view = new DataView(bytes.buffer);
    return view.getFloat64(0, true);
  };

  try {
    const lng = hexToDouble(xHex);
    const lat = hexToDouble(yHex);
    return { lat, lng };
  } catch {
    return null;
  }
}

const EARTH_RADIUS_M = 6371000;

/** Great-circle (haversine) distance between two coordinates, in meters. */
export function haversineMeters(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const toRad = (deg: number) => deg * (Math.PI / 180);
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_M * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
