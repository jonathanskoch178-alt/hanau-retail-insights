/**
 * The area the analysis covers.
 *
 * The municipality key (Amtlicher Gemeindeschlüssel) identifies the city boundary
 * unambiguously in OpenStreetMap, unlike the name, which other places share.
 */
export interface StudyArea {
  readonly name: string;
  readonly municipalityKey: string;
  /** Retail purchasing power per inhabitant, Germany = 100. */
  readonly retailPurchasingPowerIndex: number;
}

export const HANAU: StudyArea = {
  name: 'Hanau',
  municipalityKey: '06415000',
  /** Source: Stadt Hanau, "Kennzahlen zu Hanau 2026", value for 2023. */
  retailPurchasingPowerIndex: 94.4,
};
