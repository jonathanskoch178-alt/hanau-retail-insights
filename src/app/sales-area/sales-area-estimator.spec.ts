import area from '@turf/area';
import type { Building } from '../buildings/building';
import { estimateSalesArea, SALES_SHARE } from './sales-area-estimator';

const building: Building = {
  id: 'b1',
  usage: 'Gebäude',
  function: 'Gebäude für Wirtschaft oder Gewerbe',
  storeys: null,
  updatedOn: '2020-01-01',
  footprint: {
    type: 'MultiPolygon',
    coordinates: [
      [
        [
          [8.9, 50.1],
          [8.901, 50.1],
          [8.901, 50.1005],
          [8.9, 50.1005],
          [8.9, 50.1],
        ],
      ],
    ],
  },
};
const footprintAreaM2 = area(building.footprint);

describe('estimateSalesArea', () => {
  it('uses 0.75 as sales share', () => {
    expect(SALES_SHARE).toBe(0.75);
  });

  it('takes the sales share of the footprint area', () => {
    // 0.001° × 0.0005° at 50° N ≈ 71 m × 56 m ≈ 4,000 m².
    expect(footprintAreaM2).toBeGreaterThan(3900);
    expect(footprintAreaM2).toBeLessThan(4100);

    const estimate = estimateSalesArea(building, 1);
    expect(estimate).toEqual({ footprintAreaM2, storesInBuilding: 1, salesShare: 0.75, salesAreaM2: footprintAreaM2 * 0.75 });
  });

  it('splits the footprint equally between stores in the same building', () => {
    expect(estimateSalesArea(building, 2).salesAreaM2).toBeCloseTo((footprintAreaM2 / 2) * 0.75, 6);
  });
});
