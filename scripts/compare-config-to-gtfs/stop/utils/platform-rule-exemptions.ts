import type { GtfsFeed } from "corequery-gtfs";

const LINT_TIMEZONE = "Australia/Melbourne";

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

export function createTemporaryExceptionExpiringOn(
  expiryDate: string,
): IncorrectPlatformRuleExemption {
  const today = Temporal.Now.plainDateISO(LINT_TIMEZONE);
  const expiry = Temporal.PlainDate.from(expiryDate);

  return () => Temporal.PlainDate.compare(today, expiry) < 0;
}

export const terminusStationPlatformRuleExemption: IncorrectPlatformRuleExemption =
  (context) => {
    return context.movement.type !== "regular";
  };
