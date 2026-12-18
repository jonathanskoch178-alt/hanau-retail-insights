import { z } from 'zod';

/**
 * Runtime schema for Overpass API responses.
 *
 * Responses come from a third-party server, so they are validated before use
 * instead of being cast. The TypeScript types below are inferred from the
 * schemas, so the two cannot drift apart.
 *
 * Each element variant matches one output statement in the query
 * (see `buildSupermarketQuery`):
 * - node     → `out body`        : coordinates and tags
 * - way      → `out tags geom`   : outline coordinates and tags
 * - relation → `out tags center` : centre point and tags
 */

/** OSM tags. Every OSM tag value is a string. Missing tags become an empty object. */
const osmTagsSchema = z.record(z.string(), z.string()).default({});

const latLonSchema = z.object({
  lat: z.number(),
  lon: z.number(),
});

const overpassNodeSchema = z.object({
  type: z.literal('node'),
  id: z.number().int(),
  lat: z.number(),
  lon: z.number(),
  tags: osmTagsSchema,
});

const overpassWaySchema = z.object({
  type: z.literal('way'),
  id: z.number().int(),
  geometry: z.array(latLonSchema),
  tags: osmTagsSchema,
});

const overpassRelationSchema = z.object({
  type: z.literal('relation'),
  id: z.number().int(),
  center: latLonSchema,
  tags: osmTagsSchema,
});

const overpassElementSchema = z.discriminatedUnion('type', [
  overpassNodeSchema,
  overpassWaySchema,
  overpassRelationSchema,
]);

export const overpassResponseSchema = z.object({
  osm3s: z.object({
    /** Time of the OSM data the server answered from (ISO 8601). */
    timestamp_osm_base: z.string(),
    copyright: z.string(),
  }),
  elements: z.array(overpassElementSchema),
  /** Set by Overpass when the query failed on the server, e.g. a timeout. */
  remark: z.string().optional(),
});

export type OsmTags = z.infer<typeof osmTagsSchema>;
export type OverpassElement = z.infer<typeof overpassElementSchema>;
export type OverpassResponse = z.infer<typeof overpassResponseSchema>;
export type OsmElementType = OverpassElement['type'];

export class OverpassError extends Error {
  override readonly name = 'OverpassError';
}

/** Validates a raw response. Throws `OverpassError` if it is malformed or reports a server error. */
export function parseOverpassResponse(raw: unknown): OverpassResponse {
  const result = overpassResponseSchema.safeParse(raw);
  if (!result.success) {
    throw new OverpassError('Overpass returned a response in an unexpected format.', {
      cause: result.error,
    });
  }
  if (result.data.remark !== undefined) {
    throw new OverpassError(`Overpass query failed: ${result.data.remark}`);
  }
  return result.data;
}
