import type { SalesAreaEstimate } from '../sales-area/sales-area';

const squareMetres = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** The estimate, e.g. "2,018 m²", or "–" without a building. */
export function salesAreaLabel(estimate: SalesAreaEstimate | null): string {
  return estimate ? `${squareMetres.format(estimate.salesAreaM2)} m²` : '–';
}

/** The calculation behind the estimate, e.g. "5,381 m² footprint ÷ 2 stores × 0.75". */
export function salesAreaCalculation(estimate: SalesAreaEstimate): string {
  const split = estimate.storesInBuilding > 1 ? ` ÷ ${estimate.storesInBuilding} stores` : '';
  return `${squareMetres.format(estimate.footprintAreaM2)} m² footprint${split} × ${estimate.salesShare}`;
}
