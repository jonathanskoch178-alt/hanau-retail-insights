import { HANAU } from '../../shared/study-area';
import { buildSupermarketQuery } from './overpass-query';

describe('buildSupermarketQuery', () => {
  const query = buildSupermarketQuery(HANAU);

  it('selects the study area by its municipality key', () => {
    expect(query).toContain('["de:amtlicher_gemeindeschluessel"="06415000"]');
  });

  it('selects supermarkets of every OSM element type', () => {
    expect(query).toContain('nwr["shop"="supermarket"](area.searchArea)');
  });

  it('requests the output each element type needs', () => {
    expect(query).toContain('node.stores;out body;');
    expect(query).toContain('way.stores;out tags geom;');
    expect(query).toContain('rel.stores;out tags center;');
  });

  it('leaves output settings to the client', () => {
    expect(query).not.toContain('[out:json]');
  });

  it('escapes quotes in area values', () => {
    expect(buildSupermarketQuery({ ...HANAU, municipalityKey: 'a"b' })).toContain('="a\\"b"]');
  });
});
