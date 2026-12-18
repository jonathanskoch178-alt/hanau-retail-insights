import alkisDefault from '../../../public/data/alkis-buildings.default.json';
import osmDefault from '../../../public/data/osm-stores.default.json';
import type { Building } from '../buildings/building';
import { toBuilding } from '../buildings/building-mapper';
import { parseAlkisResponse } from '../data-sources/alkis/alkis-schema';
import { parseOverpassResponse } from '../data-sources/overpass/overpass-schema';
import type { StoreId } from '../stores/store';
import { toStoreSnapshot } from '../stores/store-mapper';
import { HANAU } from '../shared/study-area';
import { analyseStores } from './store-analysis';

/** The bundled default data, run through the same parsing as in the app. */
const stores = toStoreSnapshot(parseOverpassResponse(osmDefault));
const candidates = new Map<StoreId, readonly Building[]>(
  Object.entries(alkisDefault).map(([id, gml]) => [id as StoreId, parseAlkisResponse(gml).buildings.map(toBuilding)]),
);
const analysis = analyseStores(stores, { candidates }, HANAU);

describe('analyseStores (bundled default data)', () => {
  it('has ALKIS buildings for every store', () => {
    for (const { id } of stores.stores) expect(candidates.has(id)).toBe(true);
  });

  it('matches every store to a building', () => {
    expect(analysis.stores.filter(({ building }) => building.kind === 'none')).toEqual([]);
  });

  it('estimates a sales area for every matched store', () => {
    for (const { building, salesArea } of analysis.stores) {
      expect(salesArea === null).toBe(building.kind === 'none');
    }
  });

  it('estimates productivity for every store of a chain in the benchmark table', () => {
    const withEstimate = analysis.stores.filter(({ productivity }) => productivity !== null);
    const lines = new Set(withEstimate.map(({ productivity }) => productivity?.benchmark.salesLine));
    expect(lines).toEqual(
      new Set([
        'ALDI SÜD',
        'Lidl',
        'Netto',
        'PENNY',
        'NORMA',
        'EDEKA/E-aktiv/E-Neukauf',
        'REWE (inkl. Kaufpark)',
        'REWE Center (inkl. Kaufpark)',
        'Kaufland',
      ]),
    );
  });

  it('splits a shared building between its stores', () => {
    // Kaufland and Denns BioMarkt share one building (with the Kaufland car park).
    const shared = analysis.stores.filter(({ store }) => ['node/3347664555', 'node/1684753287'].includes(store.id));
    expect(shared.map(({ salesArea }) => salesArea?.storesInBuilding)).toEqual([2, 2]);
    expect(shared[0]?.salesArea?.salesAreaM2).toBeCloseTo(shared[1]?.salesArea?.salesAreaM2 ?? 0, 6);
  });

  it('matches a store mapped as a point to the building it lies in', () => {
    const lidl = analysis.stores.find(({ store }) => store.id === 'node/2040398310');
    expect(lidl?.building.kind).toBe('contains');
  });

  it('matches a store whose area centre lies just outside its building to the nearest one', () => {
    // Aldi Süd, Röderseestraße 1: the centre of its irregular OSM outline falls a few metres outside.
    const aldi = analysis.stores.find(({ store }) => store.id === 'way/41122669');
    expect(aldi?.building.kind).toBe('nearest');
    if (aldi?.building.kind !== 'nearest') return;
    expect(aldi.building.building.id).toBe('DEHE05970000gnquBL');
    expect(aldi.building.distanceMetres).toBeLessThan(10);
  });
});
