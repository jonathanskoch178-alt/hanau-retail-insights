import type { BuildingMatch, BuildingSnapshot } from '../buildings/building';
import { matchBuilding } from '../buildings/building-matcher';
import type { ProductivityEstimate } from '../productivity/productivity';
import { estimateProductivity } from '../productivity/productivity-estimator';
import type { SalesAreaEstimate } from '../sales-area/sales-area';
import { estimateSalesArea } from '../sales-area/sales-area-estimator';
import type { StudyArea } from '../shared/study-area';
import type { Store, StoreSnapshot } from '../stores/store';

/** Everything known about one store. */
export interface StoreAnalysis {
  readonly store: Store;
  readonly building: BuildingMatch;
  /** `null` if the store has no building. */
  readonly salesArea: SalesAreaEstimate | null;
  /** `null` if no benchmark exists for the store's retail line. */
  readonly productivity: ProductivityEstimate | null;
}

export interface AnalysisSnapshot {
  readonly stores: readonly StoreAnalysis[];
  /** Time of the OSM data (ISO 8601). */
  readonly osmTimestamp: string;
}

/** Runs the analysis steps for every store. */
export function analyseStores(stores: StoreSnapshot, buildings: BuildingSnapshot, area: StudyArea): AnalysisSnapshot {
  const matches = stores.stores.map((store) => ({
    store,
    building: matchBuilding(store.location, buildings.candidates.get(store.id) ?? []),
  }));
  const storesPerBuilding = countStoresPerBuilding(matches.map(({ building }) => building));

  return {
    stores: matches.map(({ store, building }) => ({
      store,
      building,
      salesArea:
        building.kind === 'none'
          ? null
          : estimateSalesArea(building.building, storesPerBuilding.get(building.building.id) ?? 1),
      productivity: estimateProductivity(store, area),
    })),
    osmTimestamp: stores.dataTimestamp,
  };
}

function countStoresPerBuilding(matches: readonly BuildingMatch[]): ReadonlyMap<string, number> {
  const counts = new Map<string, number>();
  for (const match of matches) {
    if (match.kind !== 'none') counts.set(match.building.id, (counts.get(match.building.id) ?? 0) + 1);
  }
  return counts;
}
