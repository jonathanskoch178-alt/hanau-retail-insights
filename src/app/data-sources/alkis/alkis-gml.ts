import type { LatLon } from '../../shared/geojson';

/**
 * Reads the GML (XML) returned by the ALKIS WFS into plain objects.
 *
 * Only extracts values; it does not check them. `alkis-schema.ts` validates
 * the result, so this file can stay a straightforward XML walk.
 */

const NAMESPACE = {
  gml: 'http://www.opengis.net/gml/3.2',
  ows: 'http://www.opengis.net/ows/1.1',
  alkis: 'http://repository.gdi-de.org/schemas/adv/produkt/alkis-vereinfacht/2.0',
} as const;

const BUILDING_ELEMENT = 'GebaeudeBauwerk';
const GEOMETRY_ELEMENT = 'geometrie';

export type GmlReadResult =
  | { readonly kind: 'features'; readonly timeStamp: string | null; readonly buildings: readonly GmlBuilding[] }
  | { readonly kind: 'exception'; readonly message: string }
  | { readonly kind: 'invalid' };

/** A building as read from GML: attribute values as text, plus its polygons. */
export interface GmlBuilding {
  readonly attributes: Readonly<Record<string, string>>;
  readonly polygons: readonly GmlPolygon[];
}

export interface GmlPolygon {
  readonly exterior: readonly LatLon[];
  readonly interiors: readonly (readonly LatLon[])[];
}

export function readGml(gml: string): GmlReadResult {
  const document = new DOMParser().parseFromString(gml, 'application/xml');
  if (document.getElementsByTagName('parsererror').length > 0) return { kind: 'invalid' };

  const root = document.documentElement;
  if (root.localName === 'ExceptionReport') {
    const texts = Array.from(root.getElementsByTagNameNS(NAMESPACE.ows, 'ExceptionText'), (node) => node.textContent);
    return { kind: 'exception', message: texts.join(' ').trim() || 'Unknown WFS exception' };
  }
  if (root.localName !== 'FeatureCollection') return { kind: 'invalid' };

  return {
    kind: 'features',
    timeStamp: root.getAttribute('timeStamp'),
    buildings: Array.from(root.getElementsByTagNameNS(NAMESPACE.alkis, BUILDING_ELEMENT), readBuilding),
  };
}

function readBuilding(element: Element): GmlBuilding {
  const attributes: Record<string, string> = {};
  for (const child of Array.from(element.children)) {
    if (child.namespaceURI === NAMESPACE.alkis && child.localName !== GEOMETRY_ELEMENT) {
      attributes[child.localName] = child.textContent.trim();
    }
  }
  return {
    attributes,
    polygons: Array.from(element.getElementsByTagNameNS(NAMESPACE.gml, 'Polygon'), readPolygon),
  };
}

function readPolygon(polygon: Element): GmlPolygon {
  const ring = (container: Element): readonly LatLon[] =>
    readPosList(container.getElementsByTagNameNS(NAMESPACE.gml, 'posList')[0]?.textContent ?? '');

  const exterior = polygon.getElementsByTagNameNS(NAMESPACE.gml, 'exterior')[0];
  return {
    exterior: exterior ? ring(exterior) : [],
    interiors: Array.from(polygon.getElementsByTagNameNS(NAMESPACE.gml, 'interior'), ring),
  };
}

/**
 * Reads a `gml:posList` ("lat lon lat lon …"). Returns an empty ring if the
 * list has an odd number of values, so validation rejects it.
 */
function readPosList(text: string): readonly LatLon[] {
  const values = text.trim().split(/\s+/).map(Number);
  if (values.length % 2 !== 0) return [];

  const ring: LatLon[] = [];
  for (let i = 0; i < values.length; i += 2) {
    ring.push({ lat: values[i] ?? Number.NaN, lon: values[i + 1] ?? Number.NaN });
  }
  return ring;
}
