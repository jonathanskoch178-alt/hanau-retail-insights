import type { OsmTags } from './overpass-schema';

/** The OSM tag keys this app reads. Keeps key strings in one place. */
export const OSM_TAG = {
  name: 'name',
  brand: 'brand',
  operator: 'operator',
} as const;

export type OsmTagKey = (typeof OSM_TAG)[keyof typeof OSM_TAG];

/** Returns a tag value, or `null` if the tag is missing or blank. */
export function readTag(tags: OsmTags, key: OsmTagKey): string | null {
  const value = tags[key]?.trim();
  return value ? value : null;
}
