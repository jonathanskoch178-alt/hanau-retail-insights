import type { StudyArea } from '../shared/study-area';
import type { Store } from '../stores/store';
import type { ProductivityBenchmark, ProductivityEstimate } from './productivity';
import { PRODUCTIVITY_BENCHMARKS } from './productivity-benchmarks';

/**
 * revenue per m² = benchmark of the store's retail line × purchasing power index / 100
 *
 * Returns `null` if no benchmark exists for the store, e.g. for independent stores.
 */
export function estimateProductivity(
  store: Store,
  area: StudyArea,
  benchmarks: readonly ProductivityBenchmark[] = PRODUCTIVITY_BENCHMARKS,
): ProductivityEstimate | null {
  const benchmark = findBenchmark(store, benchmarks);
  if (benchmark === null) return null;

  return {
    benchmark,
    purchasingPowerIndex: area.retailPurchasingPowerIndex,
    revenuePerM2: (benchmark.revenuePerM2 * area.retailPurchasingPowerIndex) / 100,
  };
}

/**
 * The benchmark whose name the store's OSM name or brand starts with, as a whole word,
 * ignoring case. The longest name wins, so "REWE Center Hanau" gets the
 * "REWE Center" line rather than "REWE".
 */
export function findBenchmark(
  store: Store,
  benchmarks: readonly ProductivityBenchmark[],
): ProductivityBenchmark | null {
  const storeNames = [store.name, store.brand].filter((value) => value !== null).map(normalise);

  let best: { benchmark: ProductivityBenchmark; length: number } | null = null;
  for (const benchmark of benchmarks) {
    for (const name of benchmark.names.map(normalise)) {
      const matches = storeNames.some((storeName) => storeName === name || storeName.startsWith(`${name} `));
      if (matches && (best === null || name.length > best.length)) best = { benchmark, length: name.length };
    }
  }
  return best?.benchmark ?? null;
}

function normalise(value: string): string {
  return value.trim().toLocaleLowerCase('de');
}
