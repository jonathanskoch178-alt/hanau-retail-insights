import { parseOverpassResponse } from '../data-sources/overpass/overpass-schema';
import type { OverpassElement } from '../data-sources/overpass/overpass-schema';
import { toStore, toStoreSnapshot } from './store-mapper';
import type { Store } from './store';
import hanauFixture from '../../../public/data/osm-stores.default.json';

/** Real Overpass response for Hanau, saved on 2026-12-18. */
const snapshot = toStoreSnapshot(parseOverpassResponse(hanauFixture));

function storeById(id: Store['id']): Store {
  const store = snapshot.stores.find((candidate) => candidate.id === id);
  if (!store) throw new Error(`Store ${id} missing from fixture.`);
  return store;
}

function node(tags: Record<string, string>): OverpassElement {
  return { type: 'node', id: 1, lat: 50.13, lon: 8.92, tags };
}

describe('toStoreSnapshot (Hanau fixture)', () => {
  it('maps every element to a store', () => {
    expect(snapshot.stores).toHaveLength(40);
  });

  it('keeps the date of the OSM data', () => {
    expect(snapshot.dataTimestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it('places every store inside the Hanau area', () => {
    for (const { location } of snapshot.stores) {
      const [lon, lat] = location.coordinates;
      expect(lon).toBeGreaterThan(8.8);
      expect(lon).toBeLessThan(9.1);
      expect(lat).toBeGreaterThan(50.05);
      expect(lat).toBeLessThan(50.2);
    }
  });

  it('places stores mapped as an area at the centre of that area', () => {
    // Aldi Süd, Röderseestraße: outline spans lat 50.11694–50.11759, lon 8.92840–8.92986.
    const [lon, lat] = storeById('way/41122669').location.coordinates;
    expect(lat).toBeGreaterThan(50.11694);
    expect(lat).toBeLessThan(50.11759);
    expect(lon).toBeGreaterThan(8.9284);
    expect(lon).toBeLessThan(8.92986);
  });

  it('keeps name, brand and operator as tagged', () => {
    const store = storeById('node/521541199');
    expect(store.name).toBe('Nahkauf Grigorakis GbR');
    expect(store.brand).toBe('Nahkauf');
    expect(store.operator).toBe('Georgios und Petros Grigorakis');
  });
});

describe('toStore', () => {
  it('returns null for missing or blank tags', () => {
    const store = toStore(node({ name: '  ' }));
    expect(store.name).toBeNull();
    expect(store.brand).toBeNull();
    expect(store.operator).toBeNull();
  });

  it('builds the store ID from the OSM element type and ID', () => {
    expect(toStore(node({})).id).toBe('node/1');
  });
});
