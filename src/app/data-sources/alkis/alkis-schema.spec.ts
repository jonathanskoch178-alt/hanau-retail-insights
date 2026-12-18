import { AlkisError, parseAlkisResponse } from './alkis-schema';

/** Structure of a real response from the ALKIS WFS, shortened to one building. */
function featureCollection(members: string): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<wfs:FeatureCollection timeStamp="2026-12-18T07:39:59.353+01:00"
    xmlns="http://repository.gdi-de.org/schemas/adv/produkt/alkis-vereinfacht/2.0"
    xmlns:gml="http://www.opengis.net/gml/3.2" xmlns:wfs="http://www.opengis.net/wfs/2.0">${members}</wfs:FeatureCollection>`;
}

function building(attributes: string, posList: string): string {
  return `<wfs:member><GebaeudeBauwerk gml:id="b1">
    <oid>DEHE05970000gnquBL</oid>
    <aktualit>2010-12-13Z</aktualit>
    <geometrie><gml:MultiSurface srsName="urn:ogc:def:crs:EPSG::4326"><gml:surfaceMember><gml:Polygon>
      <gml:exterior><gml:LinearRing><gml:posList>${posList}</gml:posList></gml:LinearRing></gml:exterior>
    </gml:Polygon></gml:surfaceMember></gml:MultiSurface></geometrie>
    ${attributes}
  </GebaeudeBauwerk></wfs:member>`;
}

const SQUARE = '50.1 8.9 50.1 8.901 50.101 8.901 50.101 8.9 50.1 8.9';

describe('parseAlkisResponse', () => {
  it('reads a building with its attributes and outline in lat/lon order', () => {
    const response = parseAlkisResponse(
      featureCollection(
        building(
          '<gebnutzbez>Gebäude</gebnutzbez><funktion>Gebäude für Wirtschaft oder Gewerbe</funktion><anzahlgs>2</anzahlgs>',
          SQUARE,
        ),
      ),
    );

    const [first] = response.buildings;
    expect(response.buildings).toHaveLength(1);
    expect(first?.attributes).toEqual({
      oid: 'DEHE05970000gnquBL',
      aktualit: '2010-12-13Z',
      gebnutzbez: 'Gebäude',
      funktion: 'Gebäude für Wirtschaft oder Gewerbe',
      anzahlgs: 2,
    });
    expect(first?.polygons[0]?.exterior[1]).toEqual({ lat: 50.1, lon: 8.901 });
  });

  it('leaves the storey count empty when ALKIS does not record it', () => {
    const response = parseAlkisResponse(
      featureCollection(building('<gebnutzbez>Gebäude</gebnutzbez><funktion>Wohnhaus</funktion>', SQUARE)),
    );
    expect(response.buildings[0]?.attributes.anzahlgs).toBeUndefined();
  });

  it('accepts a response without buildings', () => {
    expect(parseAlkisResponse(featureCollection('')).buildings).toEqual([]);
  });

  it('rejects an outline that is not a closed ring', () => {
    const gml = featureCollection(building('<gebnutzbez>Gebäude</gebnutzbez><funktion>x</funktion>', '50.1 8.9 50.2'));
    expect(() => parseAlkisResponse(gml)).toThrow(AlkisError);
  });

  it('reports a WFS exception with its message', () => {
    const gml = `<ows:ExceptionReport xmlns:ows="http://www.opengis.net/ows/1.1" version="2.0.0">
      <ows:Exception exceptionCode="InvalidParameterValue"><ows:ExceptionText>Invalid BBOX</ows:ExceptionText></ows:Exception>
    </ows:ExceptionReport>`;
    expect(() => parseAlkisResponse(gml)).toThrow('ALKIS request failed: Invalid BBOX');
  });

  it('rejects a response that is not XML', () => {
    expect(() => parseAlkisResponse('<html><body>502 Bad Gateway')).toThrow(AlkisError);
  });
});
