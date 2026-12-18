import { HANAU } from '../shared/study-area';
import type { Store } from '../stores/store';
import { estimateProductivity, findBenchmark } from './productivity-estimator';
import { PRODUCTIVITY_BENCHMARKS } from './productivity-benchmarks';

function store(name: string | null, brand: string | null = null): Store {
  return { id: 'node/1', name, brand, operator: null, location: { type: 'Point', coordinates: [8.92, 50.13] } };
}

function salesLineOf(name: string | null, brand: string | null = null): string | null {
  return findBenchmark(store(name, brand), PRODUCTIVITY_BENCHMARKS)?.salesLine ?? null;
}

describe('findBenchmark', () => {
  it('matches the retail line regardless of case', () => {
    expect(salesLineOf('Aldi Süd')).toBe('ALDI SÜD');
    expect(salesLineOf('ALDI Süd')).toBe('ALDI SÜD');
  });

  it('matches names that start with the retail line', () => {
    expect(salesLineOf('PENNY Klein-Auheim')).toBe('PENNY');
    expect(salesLineOf('Netto Marken-Discount')).toBe('Netto');
  });

  it('prefers the longest match', () => {
    expect(salesLineOf('REWE Center', 'Rewe')).toBe('REWE Center (inkl. Kaufpark)');
    expect(salesLineOf('REWE Yunus Cifci', 'Rewe')).toBe('REWE (inkl. Kaufpark)');
  });

  it('falls back to the brand when the name does not match', () => {
    expect(salesLineOf('Markt am Bahnhof', 'Lidl')).toBe('Lidl');
  });

  it('only matches whole words', () => {
    expect(salesLineOf('Nettomarkt')).toBeNull();
  });

  it('has no benchmark for lines missing from the source table', () => {
    expect(salesLineOf('Nahkauf', 'Nahkauf')).toBeNull();
    expect(salesLineOf('Meena Bazar')).toBeNull();
  });
});

describe('estimateProductivity', () => {
  it('scales the benchmark by the purchasing power index', () => {
    const estimate = estimateProductivity(store('Lidl'), HANAU);
    expect(estimate?.benchmark.revenuePerM2).toBe(10_880);
    expect(estimate?.purchasingPowerIndex).toBe(94.4);
    expect(estimate?.revenuePerM2).toBeCloseTo(10_880 * 0.944, 6);
  });

  it('returns null without a benchmark', () => {
    expect(estimateProductivity(store('Meena Bazar'), HANAU)).toBeNull();
  });
});
