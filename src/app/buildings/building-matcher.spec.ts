import type { MultiPolygon, Point } from 'geojson';
import type { Building } from './building';
import { matchBuilding, MAX_MATCH_DISTANCE_METRES } from './building-matcher';

/** A square building of about 70 × 70 m with its south-west corner at the given point. */
function building(id: string, lon: number, lat: number, usage = 'Gebäude'): Building {
  const size = 0.001;
  const footprint: MultiPolygon = {
    type: 'MultiPolygon',
    coordinates: [
      [
        [
          [lon, lat],
          [lon + size, lat],
          [lon + size, lat + size],
          [lon, lat + size],
          [lon, lat],
        ],
      ],
    ],
  };
  return { id, usage, function: 'Gebäude für Wirtschaft oder Gewerbe', storeys: null, footprint, updatedOn: '2020-01-01' };
}

function point(lon: number, lat: number): Point {
  return { type: 'Point', coordinates: [lon, lat] };
}

describe('matchBuilding', () => {
  const store = building('store-building', 8.9, 50.1);

  it('picks the building that contains the store', () => {
    const match = matchBuilding(point(8.9005, 50.1005), [building('other', 8.91, 50.11), store]);
    expect(match).toEqual({ kind: 'contains', building: store });
  });

  it('picks the nearest building within the distance limit', () => {
    // 0.0002° east of the building ≈ 14 m.
    const match = matchBuilding(point(8.9012, 50.1005), [store, building('far', 8.91, 50.1)]);
    expect(match.kind).toBe('nearest');
    if (match.kind !== 'nearest') return;
    expect(match.building.id).toBe('store-building');
    expect(match.distanceMetres).toBeGreaterThan(10);
    expect(match.distanceMetres).toBeLessThan(MAX_MATCH_DISTANCE_METRES);
  });

  it('finds no building beyond the distance limit', () => {
    // 0.001° east ≈ 71 m.
    expect(matchBuilding(point(8.902, 50.1005), [store])).toEqual({ kind: 'none' });
  });

  it('ignores structures that are not buildings, such as canopies', () => {
    const canopy = building('canopy', 8.9, 50.1, 'Sonstiges Bauwerk oder sonstige Einrichtung');
    expect(matchBuilding(point(8.9005, 50.1005), [canopy])).toEqual({ kind: 'none' });
  });
});
