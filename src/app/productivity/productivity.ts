/** National average space productivity of one retail line, as published. */
export interface ProductivityBenchmark {
  /** Retail line as named in the source table. */
  readonly salesLine: string;
  /** Store names or brands that belong to this line, in the spelling used in the source. */
  readonly names: readonly string[];
  /** Annual revenue per m² of sales area, in euros. */
  readonly revenuePerM2: number;
}

/** Estimated space productivity of a store, with every input of the calculation. */
export interface ProductivityEstimate {
  readonly benchmark: ProductivityBenchmark;
  /** Retail purchasing power index of the study area, Germany = 100. */
  readonly purchasingPowerIndex: number;
  /** Estimated annual revenue per m² of sales area, in euros. */
  readonly revenuePerM2: number;
}
