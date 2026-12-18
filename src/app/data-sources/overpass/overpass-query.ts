import type { StudyArea } from '../../shared/study-area';
import type { OverpassConfig } from './overpass-config';

/**
 * Builds the Overpass QL statements that select all supermarkets in the study area.
 *
 * OSM maps stores as points (node), building outlines (way) or multipolygons
 * (relation). Each type gets its own output statement so that the response
 * carries exactly what `overpass-schema.ts` expects for that type.
 */
export function buildSupermarketQuery(area: StudyArea): string {
  return [
    `area["boundary"="administrative"]["de:amtlicher_gemeindeschluessel"=${quote(area.municipalityKey)}]->.searchArea;`,
    'nwr["shop"="supermarket"](area.searchArea)->.stores;',
    'node.stores;out body;',
    'way.stores;out tags geom;',
    'rel.stores;out tags center;',
  ].join('\n');
}

/**
 * Wraps query statements into the form-encoded request body Overpass expects,
 * with JSON output and the configured timeout.
 */
export function buildOverpassRequestBody(statements: string, config: OverpassConfig): string {
  const query = `[out:json][timeout:${config.timeoutSeconds}];\n${statements}`;
  return new URLSearchParams({ data: query }).toString();
}

/** Quotes a value for use in an Overpass QL tag filter. */
function quote(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}
