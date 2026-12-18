import type { AlkisBuilding } from '../data-sources/alkis/alkis-schema';
import { toBuilding } from './building-mapper';

const outer = [
  { lat: 50.1, lon: 8.9 },
  { lat: 50.1, lon: 8.902 },
  { lat: 50.102, lon: 8.902 },
  { lat: 50.1, lon: 8.9 },
];
const courtyard = [
  { lat: 50.1005, lon: 8.9005 },
  { lat: 50.1005, lon: 8.901 },
  { lat: 50.101, lon: 8.901 },
  { lat: 50.1005, lon: 8.9005 },
];

const alkisBuilding: AlkisBuilding = {
  attributes: {
    oid: 'DEHE05970000gnquBL',
    aktualit: '2010-12-13Z',
    gebnutzbez: 'Gebäude',
    funktion: 'Gebäude für Wirtschaft oder Gewerbe',
    anzahlgs: 2,
  },
  polygons: [{ exterior: outer, interiors: [courtyard] }],
};

describe('toBuilding', () => {
  it('maps the ALKIS attributes', () => {
    expect(toBuilding(alkisBuilding)).toMatchObject({
      id: 'DEHE05970000gnquBL',
      usage: 'Gebäude',
      function: 'Gebäude für Wirtschaft oder Gewerbe',
      storeys: 2,
      updatedOn: '2010-12-13Z',
    });
  });

  it('builds a GeoJSON multipolygon in [lon, lat] order, keeping holes', () => {
    const { footprint } = toBuilding(alkisBuilding);
    expect(footprint.type).toBe('MultiPolygon');
    expect(footprint.coordinates[0]).toHaveLength(2);
    expect(footprint.coordinates[0]?.[0]?.[1]).toEqual([8.902, 50.1]);
  });

  it('uses null when the storey count is not recorded', () => {
    const attributes = { ...alkisBuilding.attributes, anzahlgs: undefined };
    expect(toBuilding({ ...alkisBuilding, attributes }).storeys).toBeNull();
  });
});
