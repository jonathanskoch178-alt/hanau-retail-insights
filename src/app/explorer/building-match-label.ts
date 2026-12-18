import type { BuildingMatch } from '../buildings/building';
import { MAX_MATCH_DISTANCE_METRES } from '../buildings/building-matcher';

/** How a building match is described in the list and on the map. */
export function buildingMatchLabel(match: BuildingMatch): string {
  switch (match.kind) {
    case 'contains':
      return 'Inside building';
    case 'nearest':
      return `Nearest building (${Math.round(match.distanceMetres)} m)`;
    case 'none':
      return `No building within ${MAX_MATCH_DISTANCE_METRES} m`;
  }
}
