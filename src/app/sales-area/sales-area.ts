/** Estimated sales area of a store, with every input of the calculation. */
export interface SalesAreaEstimate {
  /** Area of the matched ALKIS building footprint, in m². */
  readonly footprintAreaM2: number;
  /** Number of stores matched to the same building. The footprint is split equally. */
  readonly storesInBuilding: number;
  /** Share of the floor area that is sales floor. */
  readonly salesShare: number;
  readonly salesAreaM2: number;
}
