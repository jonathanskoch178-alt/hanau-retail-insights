import type { MultiPolygon } from 'geojson';
import type { AlkisBuilding } from '../data-sources/alkis/alkis-schema';
import { toPosition } from '../shared/geojson';
import type { Building } from './building';

export function toBuilding({ attributes, polygons }: AlkisBuilding): Building {
  const footprint: MultiPolygon = {
    type: 'MultiPolygon',
    coordinates: polygons.map(({ exterior, interiors }) => [exterior, ...interiors].map((ring) => ring.map(toPosition))),
  };

  return {
    id: attributes.oid,
    usage: attributes.gebnutzbez,
    function: attributes.funktion,
    storeys: attributes.anzahlgs ?? null,
    footprint,
    updatedOn: attributes.aktualit,
  };
}
