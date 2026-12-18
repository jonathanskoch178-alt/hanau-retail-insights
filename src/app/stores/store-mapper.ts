import type { Point } from 'geojson';
import { OSM_TAG, readTag } from '../data-sources/overpass/osm-tags';
import type { OverpassElement, OverpassResponse } from '../data-sources/overpass/overpass-schema';
import { polygonCentroid, toPoint, toPolygon } from '../shared/geojson';
import type { Store, StoreSnapshot } from './store';

export function toStoreSnapshot(response: OverpassResponse): StoreSnapshot {
  return {
    stores: response.elements.map(toStore),
    dataTimestamp: response.osm3s.timestamp_osm_base,
  };
}

export function toStore(element: OverpassElement): Store {
  const { tags } = element;

  return {
    id: `${element.type}/${element.id}`,
    name: readTag(tags, OSM_TAG.name),
    brand: readTag(tags, OSM_TAG.brand),
    operator: readTag(tags, OSM_TAG.operator),
    location: locationOf(element),
  };
}

/** The store point: the node itself, the centre of a way's outline, or the centre Overpass gives for a relation. */
function locationOf(element: OverpassElement): Point {
  switch (element.type) {
    case 'node':
      return toPoint(element);
    case 'way': {
      const outline = toPolygon(element.geometry);
      if (outline) return polygonCentroid(outline);
      const first = element.geometry[0];
      if (first) return toPoint(first);
      throw new Error(`OSM way ${element.id} has no coordinates.`);
    }
    case 'relation':
      return toPoint(element.center);
  }
}
