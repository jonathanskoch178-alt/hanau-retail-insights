import type { ProductivityEstimate } from '../productivity/productivity';
import { BENCHMARK_SOURCE } from '../productivity/productivity-benchmarks';

const euros = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** The estimate, e.g. "€9,232/m²", or "–" without a benchmark. */
export function productivityLabel(estimate: ProductivityEstimate | null): string {
  return estimate ? `€${euros.format(estimate.revenuePerM2)}/m²` : '–';
}

/** The calculation behind the estimate, e.g. "€9,780/m² (ALDI SÜD) × 94.4 / 100". */
export function productivityCalculation(estimate: ProductivityEstimate): string {
  const { benchmark, purchasingPowerIndex } = estimate;
  return `€${euros.format(benchmark.revenuePerM2)}/m² (${benchmark.salesLine}) × ${purchasingPowerIndex} / 100`;
}

/** Explanation for stores without an estimate. */
export const NO_BENCHMARK = `No benchmark for this store in the ${BENCHMARK_SOURCE}`;
