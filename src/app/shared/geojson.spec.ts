import { boundingBoxAround, toLatLon, toPoint, toPolygon } from './geojson';

describe('geojson', () => {
  it('converts between lat/lon and GeoJSON [lon, lat] order', () => {
    const point = toPoint({ lat: 50.13, lon: 8.92 });
    expect(point.coordinates).toEqual([8.92, 50.13]);
    expect(toLatLon(point)).toEqual({ lat: 50.13, lon: 8.92 });
  });

  it('builds a polygon only from a closed ring', () => {
    const ring = [
      { lat: 50, lon: 8 },
      { lat: 50, lon: 9 },
      { lat: 51, lon: 9 },
      { lat: 50, lon: 8 },
    ];
    expect(toPolygon(ring)?.type).toBe('Polygon');
    expect(toPolygon(ring.slice(0, 3))).toBeNull();
  });

  it('builds a box of the given size around a point', () => {
    const box = boundingBoxAround({ lat: 50.13, lon: 8.92 }, 30);
    // 30 m ≈ 0.00027° latitude; a degree of longitude is shorter at 50° N, so the delta is larger.
    expect(box.north - 50.13).toBeCloseTo(0.00027, 5);
    expect(box.east - 8.92).toBeCloseTo(0.00042, 5);
    expect(box.south).toBeCloseTo(50.13 - (box.north - 50.13), 10);
  });
});
