import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import pointToPolygonDistance from '@turf/point-to-polygon-distance';
import type { Point } from 'geojson';
import type { BoundingBox } from '../shared/geojson';
import { boundingBoxAround, toLatLon } from '../shared/geojson';
import type { Building, BuildingMatch } from './building';

/** A store further than this from every building gets no match. */
export const MAX_MATCH_DISTANCE_METRES = 30;

/**
 * ALKIS usage class of actual buildings. Other entries in the same layer,
 * such as canopies over parking spaces ("Sonstiges Bauwerk oder sonstige
 * Einrichtung"), are not candidates.
 */
export const BUILDING_USAGE = 'Gebäude';

/** Area in which candidate buildings are searched: every building a match could come from. */
export function candidateSearchArea(location: Point): BoundingBox {
  return boundingBoxAround(toLatLon(location), MAX_MATCH_DISTANCE_METRES);
}

/**
 * Assigns a building to a store location:
 * 1. the building that contains the location, otherwise
 * 2. the nearest building within `MAX_MATCH_DISTANCE_METRES`, otherwise
 * 3. no building.
 */
export function matchBuilding(location: Point, candidates: readonly Building[]): BuildingMatch {
  const buildings = candidates.filter((building) => building.usage === BUILDING_USAGE);

  const containing = buildings.find((building) => booleanPointInPolygon(location, building.footprint));
  if (containing) return { kind: 'contains', building: containing };

  let nearest: { building: Building; distanceMetres: number } | null = null;
  for (const building of buildings) {
    const distanceMetres = pointToPolygonDistance(location, building.footprint, { units: 'meters' });
    if (distanceMetres <= MAX_MATCH_DISTANCE_METRES && (nearest === null || distanceMetres < nearest.distanceMetres)) {
      nearest = { building, distanceMetres };
    }
  }
  return nearest ? { kind: 'nearest', ...nearest } : { kind: 'none' };
}
