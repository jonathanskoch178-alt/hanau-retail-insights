import area from '@turf/area';
import type { Building } from '../buildings/building';
import type { SalesAreaEstimate } from './sales-area';

/**
 * Share of a food store's floor area that is sales floor (the rest is storage,
 * back office, staff rooms). The German Federal Administrative Court states that
 * the ratio of sales area to gross floor area has shifted from about 2:3 to 3:4
 * (BVerwG, judgment of 24.11.2005, 4 C 10.04).
 */
export const SALES_SHARE = 0.75;

/**
 * sales area = footprint area ÷ stores in the building × sales share
 *
 * The footprint counts once: the sales floor is assumed to be on one level.
 * Stores sharing a building get equal parts, because no public data records
 * how the space inside a building is divided.
 */
export function estimateSalesArea(building: Building, storesInBuilding: number): SalesAreaEstimate {
  const footprintAreaM2 = area(building.footprint);
  return {
    footprintAreaM2,
    storesInBuilding,
    salesShare: SALES_SHARE,
    salesAreaM2: (footprintAreaM2 / storesInBuilding) * SALES_SHARE,
  };
}
