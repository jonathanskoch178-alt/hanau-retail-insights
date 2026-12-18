/**
 * Creates the default data shipped with the app (public/data/) by sending the
 * same requests as the app's Sync button:
 *   1. stores from Overpass → osm-stores.default.json (raw response)
 *   2. ALKIS buildings around each store → alkis-buildings.default.json (store ID → raw GML)
 *
 * Run from the project root: npm run data:update
 */
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { candidateSearchArea } from '../src/app/buildings/building-matcher';
import { DEFAULT_ALKIS_CONFIG } from '../src/app/data-sources/alkis/alkis-config';
import { buildBuildingsUrl } from '../src/app/data-sources/alkis/alkis-query';
import { DEFAULT_OVERPASS_CONFIG } from '../src/app/data-sources/overpass/overpass-config';
import { buildOverpassRequestBody, buildSupermarketQuery } from '../src/app/data-sources/overpass/overpass-query';
import { parseOverpassResponse } from '../src/app/data-sources/overpass/overpass-schema';
import { HANAU } from '../src/app/shared/study-area';
import type { StoreId } from '../src/app/stores/store';
import { toStoreSnapshot } from '../src/app/stores/store-mapper';

const OUTPUT_DIR = resolve('public/data');
const HEADERS = { 'User-Agent': 'hanau-retail-insights (default data script)' };

async function main(): Promise<void> {
  const overpassText = await request(DEFAULT_OVERPASS_CONFIG.endpoint, {
    method: 'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: buildOverpassRequestBody(buildSupermarketQuery(HANAU), DEFAULT_OVERPASS_CONFIG),
  });
  const { stores } = toStoreSnapshot(parseOverpassResponse(JSON.parse(overpassText)));
  await writeFile(resolve(OUTPUT_DIR, 'osm-stores.default.json'), overpassText);
  console.log(`Stores: ${stores.length}`);

  const buildings: Record<StoreId, string> = {};
  for (const store of stores) {
    const url = buildBuildingsUrl(candidateSearchArea(store.location), DEFAULT_ALKIS_CONFIG);
    const gml = await request(url, { headers: HEADERS });
    if (!gml.includes('FeatureCollection')) throw new Error(`Unexpected ALKIS response for ${store.id}`);
    buildings[store.id] = gml;
    console.log(`Buildings around ${store.id}: done`);
  }
  await writeFile(resolve(OUTPUT_DIR, 'alkis-buildings.default.json'), JSON.stringify(buildings, null, 2));
  console.log('Default data updated.');
}

async function request(url: string, init: RequestInit): Promise<string> {
  const response = await fetch(url, init);
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}: ${url}`);
  return response.text();
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
