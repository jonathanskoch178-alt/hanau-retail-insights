import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable, InjectionToken } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';
import type { OverpassConfig } from './overpass-config';
import { DEFAULT_OVERPASS_CONFIG } from './overpass-config';
import { buildOverpassRequestBody } from './overpass-query';
import type { OverpassResponse } from './overpass-schema';
import { parseOverpassResponse } from './overpass-schema';

export const OVERPASS_CONFIG = new InjectionToken<OverpassConfig>('OVERPASS_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_OVERPASS_CONFIG,
});

/** Sends Overpass QL queries and returns validated responses. */
@Injectable({ providedIn: 'root' })
export class OverpassClient {
  private readonly http = inject(HttpClient);
  private readonly config = inject(OVERPASS_CONFIG);

  /** Runs query statements. JSON output and the timeout are added here. */
  query(statements: string): Observable<OverpassResponse> {
    const body = buildOverpassRequestBody(statements, this.config);
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });

    return this.http
      .post<unknown>(this.config.endpoint, body, { headers })
      .pipe(map(parseOverpassResponse));
  }
}
