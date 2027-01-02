import type { GtfsFeed } from "corequery-gtfs";

export type IncorrectPlatformRuleExemption = (context: {
  trip: GtfsScheduledTrip;
  movement: GtfsScheduledServicingMovement;
  gtfsPosition: number;
  rulePosition: number;
}) => boolean;

// TODO: `corequery-gtfs` should just export these, then we wouldn't have to
// resort to this sort of thing.
type GtfsScheduledTrip = ReturnType<
  GtfsFeed["scheduleData"]["allTrips"]
>[number];
type GtfsScheduledServicingMovement = Exclude<
  GtfsScheduledTrip["movements"][number],
  { type: "passing" }
>;
