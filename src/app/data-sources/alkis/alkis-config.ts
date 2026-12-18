export interface AlkisConfig {
  /** WFS endpoint of the simplified ALKIS service ("ALKIS vereinfacht") of HVBG Hessen. */
  readonly endpoint: string;
  /** Feature type that holds building footprints. */
  readonly buildingTypeName: string;
}

/** Source notice for ALKIS data, as HTML for the map. */
export const ALKIS_ATTRIBUTION =
  'Geobasisdaten &copy; <a href="https://hvbg.hessen.de">Hessische Verwaltung für Bodenmanagement und Geoinformation</a>';

export const DEFAULT_ALKIS_CONFIG: AlkisConfig = {
  endpoint: 'https://www.gds.hessen.de/wfs2/aaa-suite/cgi-bin/alkis/vereinf/wfs',
  buildingTypeName: 'ave:GebaeudeBauwerk',
};
