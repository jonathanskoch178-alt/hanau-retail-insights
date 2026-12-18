export interface OverpassConfig {
  /** Overpass interpreter URL. */
  readonly endpoint: string;
  /** Server-side query timeout in seconds. */
  readonly timeoutSeconds: number;
}

/** Source notice required by the OSM licence (ODbL), as HTML for the map. */
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

export const DEFAULT_OVERPASS_CONFIG: OverpassConfig = {
  endpoint: 'https://overpass-api.de/api/interpreter',
  timeoutSeconds: 60,
};
