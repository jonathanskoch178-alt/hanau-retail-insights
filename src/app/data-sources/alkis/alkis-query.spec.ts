import { DEFAULT_ALKIS_CONFIG } from './alkis-config';
import { buildBuildingsUrl } from './alkis-query';

describe('buildBuildingsUrl', () => {
  const url = new URL(buildBuildingsUrl({ south: 50.1, west: 8.9, north: 50.2, east: 9.0 }, DEFAULT_ALKIS_CONFIG));

  it('requests building footprints with WFS 2.0 GetFeature', () => {
    expect(url.origin + url.pathname).toBe(DEFAULT_ALKIS_CONFIG.endpoint);
    expect(url.searchParams.get('REQUEST')).toBe('GetFeature');
    expect(url.searchParams.get('VERSION')).toBe('2.0.0');
    expect(url.searchParams.get('TYPENAMES')).toBe('ave:GebaeudeBauwerk');
  });

  it('asks for WGS84 and passes the box in lat/lon order', () => {
    expect(url.searchParams.get('SRSNAME')).toBe('urn:ogc:def:crs:EPSG::4326');
    expect(url.searchParams.get('BBOX')).toBe('50.1,8.9,50.2,9,urn:ogc:def:crs:EPSG::4326');
  });
});
