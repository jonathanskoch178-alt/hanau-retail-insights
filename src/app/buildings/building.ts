import type { MultiPolygon } from 'geojson';
import type { StoreId } from '../stores/store';

/** A building footprint from ALKIS. */
export interface Building {
  /** ALKIS object ID. */
  readonly id: string;
  /** ALKIS usage class (`gebnutzbez`). */
  readonly usage: string;
  /** ALKIS function (`funktion`). */
  readonly function: string;
  /** Storeys above ground (`anzahlgs`), or `null` if not recorded. */
  readonly storeys: number | null;
  readonly footprint: MultiPolygon;
  /** Date of the last ALKIS update (`aktualit`). */
  readonly updatedOn: string;
}

/** The building assigned to a store, and how it was found. */
export type BuildingMatch =
  | { readonly kind: 'contains'; readonly building: Building }
  | { readonly kind: 'nearest'; readonly building: Building; readonly distanceMetres: number }
  | { readonly kind: 'none' };

/** Buildings found near each store. */
export interface BuildingSnapshot {
  readonly candidates: ReadonlyMap<StoreId, readonly Building[]>;
}
