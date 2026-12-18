import { OverpassError, parseOverpassResponse } from './overpass-schema';

const validResponse = {
  version: 0.6,
  osm3s: { timestamp_osm_base: '2026-12-18T05:55:43Z', copyright: 'ODbL' },
  elements: [{ type: 'node', id: 1, lat: 50.13, lon: 8.92, tags: { shop: 'supermarket' } }],
};

describe('parseOverpassResponse', () => {
  it('accepts a valid response', () => {
    expect(parseOverpassResponse(validResponse).elements).toHaveLength(1);
  });

  it('fills in missing tags with an empty object', () => {
    const response = parseOverpassResponse({
      ...validResponse,
      elements: [{ type: 'node', id: 1, lat: 50.13, lon: 8.92 }],
    });
    expect(response.elements[0]?.tags).toEqual({});
  });

  it('rejects a response in an unexpected format', () => {
    expect(() => parseOverpassResponse({ elements: 'none' })).toThrow(OverpassError);
  });

  it('rejects a response that reports a server error', () => {
    expect(() =>
      parseOverpassResponse({ ...validResponse, elements: [], remark: 'runtime error: Query timed out' }),
    ).toThrow(/Query timed out/);
  });
});
