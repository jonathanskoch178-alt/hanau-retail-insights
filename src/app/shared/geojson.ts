import centroid from '@turf/centroid';
import type { Point, Polygon, Position } from 'geojson';

/** A coordinate in latitude/longitude order, as most APIs return it. */
export interface LatLon {
  readonly lat: number;
  readonly lon: number;
}

/** A rectangle in latitude/longitude degrees. */
export interface BoundingBox {
  readonly south: number;
  readonly west: number;
  readonly north: number;
  readonly east: number;
}

/** Length of one degree of latitude in metres (mean value). */
const METRES_PER_DEGREE_LATITUDE = 111_320;

/**
 * Square of ±`metres` around a coordinate. Uses the local length of a degree,
 * which is accurate enough for distances of a few hundred metres.
 */
export function boundingBoxAround({ lat, lon }: LatLon, metres: number): BoundingBox {
  const latDelta = metres / METRES_PER_DEGREE_LATITUDE;
  const lonDelta = metres / (METRES_PER_DEGREE_LATITUDE * Math.cos((lat * Math.PI) / 180));
  return { south: lat - latDelta, west: lon - lonDelta, north: lat + latDelta, east: lon + lonDelta };
}

/** Converts a coordinate to a GeoJSON position. GeoJSON order is [lon, lat]. */
export function toPosition({ lat, lon }: LatLon): Position {
  return [lon, lat];
}

export function toPoint(coordinate: LatLon): Point {
  return { type: 'Point', coordinates: toPosition(coordinate) };
}

/** Reads a GeoJSON point back as latitude/longitude. */
export function toLatLon(point: Point): LatLon {
  const [lon, lat] = point.coordinates;
  if (lon === undefined || lat === undefined) throw new Error('Point has no coordinates.');
  return { lat, lon };
}

/**
 * Converts a ring of coordinates to a polygon.
 * Returns `null` if the ring is not closed (a line, not an area).
 */
export function toPolygon(coordinates: readonly LatLon[]): Polygon | null {
  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];
  const isClosedRing =
    coordinates.length >= 4 &&
    first !== undefined &&
    last !== undefined &&
    first.lat === last.lat &&
    first.lon === last.lon;

  return isClosedRing ? { type: 'Polygon', coordinates: [coordinates.map(toPosition)] } : null;
}

/** Centre point of a polygon. */
export function polygonCentroid(polygon: Polygon): Point {
  return centroid(polygon).geometry;
}
