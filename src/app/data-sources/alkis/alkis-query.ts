import type { BoundingBox } from '../../shared/geojson';
import type { AlkisConfig } from './alkis-config';

/**
 * WGS84 as an OGC URN. With this form, WFS 2.0 uses latitude/longitude axis order,
 * both for the BBOX filter and for coordinates in the response.
 */
export const WGS84_LAT_LON = 'urn:ogc:def:crs:EPSG::4326';

/** WFS 2.0 GetFeature URL for all building footprints that intersect the box. */
export function buildBuildingsUrl(box: BoundingBox, config: AlkisConfig): string {
  const params = new URLSearchParams({
    SERVICE: 'WFS',
    VERSION: '2.0.0',
    REQUEST: 'GetFeature',
    TYPENAMES: config.buildingTypeName,
    SRSNAME: WGS84_LAT_LON,
    BBOX: [box.south, box.west, box.north, box.east, WGS84_LAT_LON].join(','),
  });
  return `${config.endpoint}?${params.toString()}`;
}
