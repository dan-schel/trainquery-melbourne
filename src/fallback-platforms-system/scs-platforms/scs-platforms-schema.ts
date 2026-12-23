import { buildZodTransform } from "@dan-schel/js-utils";
import z from "zod";

export const scsPlatformsSchema = z.object({
  // 1181 is the PTV API for Southern Cross.
  //
  // TODO: The relay uses it because it also has a suburban platforms API
  // endpoint too, which supplies platform data for several suburban stations,
  // and I wanted to use the same interface for both endpoints. Given TrainQuery
  // v4 gets suburban platform data via the GTFS data itself, this schema could
  // be simplified in the future once TrainQuery v3 is decomissioned.
  1181: z
    .object({
      terminusName: z.string(),
      scheduledDepartureTime: z
        .string()
        .transform(buildZodTransform((val) => Temporal.Instant.from(val))),
      platform: z.string(),
    })
    .array(),
});

export type ScsPlatforms = z.infer<typeof scsPlatformsSchema>[1181];
