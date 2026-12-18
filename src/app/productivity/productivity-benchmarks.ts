import type { ProductivityBenchmark } from './productivity';

/** Citation shown with every estimate. */
export const BENCHMARK_SOURCE = 'Hahn Retail Real Estate Report 2026/2027, table [09]';

/**
 * Space productivity of food retailers in Germany, 2025, transcribed from
 * Hahn Retail Real Estate Report 2026/2027, table [09] "Entwicklung der
 * Standortzahl und Flächenproduktivität von Händlern aus dem
 * Lebensmitteleinzelhandel 2025" (data: TradeDimensions, bulwiengesa,
 * as of Q2 2026; excluding online revenue).
 *
 * All rows of the table are listed, not only the chains found in Hanau.
 */
export const PRODUCTIVITY_BENCHMARKS: readonly ProductivityBenchmark[] = [
  { salesLine: 'ALDI Nord', names: ['ALDI Nord'], revenuePerM2: 7_540 },
  { salesLine: 'ALDI SÜD', names: ['ALDI SÜD'], revenuePerM2: 9_780 },
  { salesLine: 'Netto', names: ['Netto'], revenuePerM2: 5_420 },
  { salesLine: 'EDEKA/E-aktiv/E-Neukauf', names: ['EDEKA', 'E-aktiv', 'E-Neukauf'], revenuePerM2: 5_890 },
  { salesLine: 'E-Center', names: ['E-Center'], revenuePerM2: 5_930 },
  { salesLine: 'Marktkauf', names: ['Marktkauf'], revenuePerM2: 5_050 },
  { salesLine: 'PENNY', names: ['PENNY'], revenuePerM2: 6_770 },
  { salesLine: 'REWE (inkl. Kaufpark)', names: ['REWE', 'Kaufpark'], revenuePerM2: 5_140 },
  { salesLine: 'REWE Center (inkl. Kaufpark)', names: ['REWE Center'], revenuePerM2: 4_530 },
  { salesLine: 'Lidl', names: ['Lidl'], revenuePerM2: 10_880 },
  { salesLine: 'Kaufland', names: ['Kaufland'], revenuePerM2: 6_560 },
  { salesLine: 'Famila Nordost', names: ['Famila Nordost'], revenuePerM2: 5_370 },
  { salesLine: 'Famila Nordwest', names: ['Famila Nordwest'], revenuePerM2: 5_230 },
  { salesLine: 'Globus', names: ['Globus'], revenuePerM2: 7_100 },
  { salesLine: 'NORMA', names: ['NORMA'], revenuePerM2: 4_400 },
];
