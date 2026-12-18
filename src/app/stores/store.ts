import type { Point } from 'geojson';
import type { OsmElementType } from '../data-sources/overpass/overpass-schema';

/** Stable store ID, taken from the OSM element, e.g. `node/2040398310`. */
export type StoreId = `${OsmElementType}/${number}`;

/** A store as tagged in OpenStreetMap. Values are taken as they are, without corrections. */
export interface Store {
  readonly id: StoreId;
  /** OSM `name` tag. */
  readonly name: string | null;
  /** OSM `brand` tag. */
  readonly brand: string | null;
  /** OSM `operator` tag. */
  readonly operator: string | null;
  /** Store point. For stores mapped as an area in OSM: the centre of that area. */
  readonly location: Point;
}

/**
 * The assignment asks for "operator/brand" as one value: the brand,
 * or the operator if no brand is tagged.
 */
export function brandOrOperator(store: Store): string | null {
  return store.brand ?? store.operator;
}

/** All stores from one fetch, with the date of the data. */
export interface StoreSnapshot {
  readonly stores: readonly Store[];
  /** Time of the OSM data (ISO 8601). */
  readonly dataTimestamp: string;
}
