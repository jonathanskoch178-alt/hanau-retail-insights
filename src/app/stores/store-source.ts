import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';
import type { StudyArea } from '../shared/study-area';
import { HANAU } from '../shared/study-area';
import { OverpassClient } from '../data-sources/overpass/overpass-client';
import { parseOverpassResponse } from '../data-sources/overpass/overpass-schema';
import { buildSupermarketQuery } from '../data-sources/overpass/overpass-query';
import { toStoreSnapshot } from './store-mapper';
import type { StoreSnapshot } from './store';

/**
 * Saved Overpass response for Hanau, shipped with the app so it works offline.
 * Created by running the same query as `fetchStores`.
 */
export const DEFAULT_STORES_URL = 'data/osm-stores.default.json';

/** Step 1: loads all supermarkets and discounters in the study area from OpenStreetMap. */
@Injectable({ providedIn: 'root' })
export class StoreSource {
  private readonly http = inject(HttpClient);
  private readonly overpass = inject(OverpassClient);

  /** Live data from the Overpass API. */
  fetchStores(area: StudyArea = HANAU): Observable<StoreSnapshot> {
    return this.overpass.query(buildSupermarketQuery(area)).pipe(map(toStoreSnapshot));
  }

  /** The bundled snapshot. Goes through the same validation and mapping as live data. */
  loadDefault(): Observable<StoreSnapshot> {
    return this.http
      .get<unknown>(DEFAULT_STORES_URL)
      .pipe(map(parseOverpassResponse), map(toStoreSnapshot));
  }
}
