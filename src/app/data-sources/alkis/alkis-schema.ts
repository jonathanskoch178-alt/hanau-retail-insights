import { z } from 'zod';
import { readGml } from './alkis-gml';

/**
 * Runtime schema for building footprints from the simplified ALKIS WFS.
 *
 * Field names follow the official schema "ALKIS vereinfacht 2.0"
 * (type `GebaeudeBauwerk`), so they stay German here.
 */

const latLonSchema = z.object({ lat: z.number(), lon: z.number() });

/** A closed ring needs at least 4 positions (first = last). */
const ringSchema = z.array(latLonSchema).min(4);

const polygonSchema = z.object({
  exterior: ringSchema,
  interiors: z.array(ringSchema),
});

const alkisBuildingSchema = z.object({
  attributes: z.object({
    /** Object ID, unique across Germany. */
    oid: z.string().min(1),
    /** Date of the last update. */
    aktualit: z.string(),
    /** Usage class, e.g. "Gebäude" or "Sonstiges Bauwerk oder sonstige Einrichtung". */
    gebnutzbez: z.string(),
    /** Function, e.g. "Gebäude für Wirtschaft oder Gewerbe". */
    funktion: z.string(),
    /** Number of storeys above ground, if recorded. */
    anzahlgs: z.coerce.number().int().nonnegative().optional(),
  }),
  polygons: z.array(polygonSchema).min(1),
});

const alkisResponseSchema = z.object({
  timeStamp: z.string().nullable(),
  buildings: z.array(alkisBuildingSchema),
});

export type AlkisBuilding = z.infer<typeof alkisBuildingSchema>;
export type AlkisResponse = z.infer<typeof alkisResponseSchema>;

export class AlkisError extends Error {
  override readonly name = 'AlkisError';
}

/** Reads and validates a GML response. Throws `AlkisError` if it is malformed or reports a server error. */
export function parseAlkisResponse(gml: string): AlkisResponse {
  const read = readGml(gml);
  switch (read.kind) {
    case 'invalid':
      throw new AlkisError('ALKIS returned a response that is not a WFS feature collection.');
    case 'exception':
      throw new AlkisError(`ALKIS request failed: ${read.message}`);
    case 'features': {
      const result = alkisResponseSchema.safeParse(read);
      if (!result.success) {
        throw new AlkisError('ALKIS returned buildings in an unexpected format.', { cause: result.error });
      }
      return result.data;
    }
  }
}
