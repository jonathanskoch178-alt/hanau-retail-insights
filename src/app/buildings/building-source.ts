import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { from, map, mergeMap, toArray } from 'rxjs';
import { z } from 'zod';
import { AlkisClient } from '../data-sources/alkis/alkis-client';
import { parseAlkisResponse } from '../data-sources/alkis/alkis-schema';
import type { Store, StoreId } from '../stores/store';
import type { Building, BuildingSnapshot } from './building';
import { toBuilding } from './building-mapper';
import { candidateSearchArea } from './building-matcher';

/**
 * Saved ALKIS responses for the stores in the default OSM data, shipped with the app.
 * Format: store ID → raw GML response. Created by `npm run data:update`.
 */
export const DEFAULT_BUILDINGS_URL = 'data/alkis-buildings.default.json';

/** Requests sent to ALKIS at the same time during a sync. */
const MAX_PARALLEL_REQUESTS = 4;

const storeIdSchema = z.templateLiteral([z.enum(['node', 'way', 'relation']), '/', z.number().int()]);
const defaultFileSchema = z.record(storeIdSchema, z.string());

/** Step 2: loads the ALKIS buildings around each store. */
@Injectable({ providedIn: 'root' })
export class BuildingSource {
  private readonly http = inject(HttpClient);
  private readonly alkis = inject(AlkisClient);

  /** Live data: one ALKIS request per store. */
  fetchCandidates(stores: readonly Store[]): Observable<BuildingSnapshot> {
    return from(stores).pipe(
      mergeMap(
        (store) =>
          this.alkis
            .getBuildings(candidateSearchArea(store.location))
            .pipe(map((response) => [store.id, response.buildings.map(toBuilding)] as const)),
        MAX_PARALLEL_REQUESTS,
      ),
      toArray(),
      map(toBuildingSnapshot),
    );
  }

  /** The bundled responses. Go through the same validation and mapping as live data. */
  loadDefault(): Observable<BuildingSnapshot> {
    return this.http.get<unknown>(DEFAULT_BUILDINGS_URL).pipe(
      map((raw) => defaultFileSchema.parse(raw)),
      map((file) =>
        Object.entries(file).map(
          ([storeId, gml]) => [storeIdSchema.parse(storeId), parseAlkisResponse(gml).buildings.map(toBuilding)] as const,
        ),
      ),
      map(toBuildingSnapshot),
    );
  }
}

function toBuildingSnapshot(entries: readonly (readonly [StoreId, readonly Building[]])[]): BuildingSnapshot {
  return { candidates: new Map(entries) };
}
