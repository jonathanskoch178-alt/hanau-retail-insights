import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { OVERPASS_CONFIG, OverpassClient } from './overpass-client';
import type { OverpassConfig } from './overpass-config';

const config: OverpassConfig = { endpoint: 'https://overpass.test/api/interpreter', timeoutSeconds: 30 };

describe('OverpassClient', () => {
  let client: OverpassClient;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: OVERPASS_CONFIG, useValue: config }],
    });
    client = TestBed.inject(OverpassClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts the query as a form field with JSON output and the configured timeout', async () => {
    const result = firstValueFrom(client.query('node(1);out body;'));

    const request = http.expectOne(config.endpoint);
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('Content-Type')).toBe('application/x-www-form-urlencoded');
    const body = new URLSearchParams(request.request.body as string);
    expect(body.get('data')).toBe('[out:json][timeout:30];\nnode(1);out body;');

    request.flush({
      osm3s: { timestamp_osm_base: '2026-12-18T05:55:43Z', copyright: 'ODbL' },
      elements: [{ type: 'node', id: 1, lat: 50.13, lon: 8.92 }],
    });
    expect((await result).elements).toHaveLength(1);
  });
});
