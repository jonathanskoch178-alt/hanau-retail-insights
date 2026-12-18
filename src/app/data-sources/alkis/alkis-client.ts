import { HttpClient } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';
import type { BoundingBox } from '../../shared/geojson';
import type { AlkisConfig } from './alkis-config';
import { DEFAULT_ALKIS_CONFIG } from './alkis-config';
import { buildBuildingsUrl } from './alkis-query';
import type { AlkisResponse } from './alkis-schema';
import { parseAlkisResponse } from './alkis-schema';

export const ALKIS_CONFIG = new InjectionToken<AlkisConfig>('ALKIS_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_ALKIS_CONFIG,
});

/** Requests building footprints from the ALKIS WFS and returns validated responses. */
@Injectable({ providedIn: 'root' })
export class AlkisClient {
  private readonly http = inject(HttpClient);
  private readonly config = inject(ALKIS_CONFIG);

  /** All buildings that intersect the box. */
  getBuildings(box: BoundingBox): Observable<AlkisResponse> {
    return this.http
      .get(buildBuildingsUrl(box, this.config), { responseType: 'text' })
      .pipe(map(parseAlkisResponse));
  }
}
