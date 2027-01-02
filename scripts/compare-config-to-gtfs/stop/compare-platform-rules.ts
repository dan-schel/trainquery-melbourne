import { assertNever, groupBy, itsOk } from "@dan-schel/js-utils";
import { Tags, type StopConfig } from "corequery";
import type { GtfsFeed, GtfsSystem } from "corequery-gtfs";
import { platformRulesMapping } from "../../../src/fallback-platforms-system/platform-rules/platform-rules-mapping.js";
import { unknownPlatformsRule } from "../../../src/fallback-platforms-system/platform-rules/rules.js";
import { getStopName } from "../../../src/utils/get-stop-name.js";
import { getPositionName } from "../../../src/utils/get-position-name.js";
import type { IssueCollector } from "../issue-collector.js";
import { stops } from "../../../src/config/corequery/stops/index.js";
import * as stop from "../../../src/config/corequery/stops/stop-ids.js";
import { caulfieldPlatformRuleExemption } from "./platform-rule-exemptions/caulfield.js";
import type { IncorrectPlatformRuleExemption } from "./platform-rule-exemptions/types.js";
import { terminusStationPlatformRuleExemption } from "./platform-rule-exemptions/terminus-station.js";
import { temporaryExceptionExpiringOn } from "./platform-rule-exemptions/temporary-exception.js";

// TODO: `corequery-gtfs` should just export these, then we wouldn't have to
// resort to this sort of thing.
type GtfsScheduledTrip = ReturnType<
  GtfsFeed["scheduleData"]["allTrips"]
>[number];

const exemptionRules: Record<number, IncorrectPlatformRuleExemption> = {
  // These are all examples of stations where the majority of trains run through
  // using consistent rules, but some trains terminate and don't follow those
  // rules.
  //
  // Note: The reason NOT to just exempt all terminating/originating movements
  // from linting, is that stations where trains always/very frequently
  // terminate should honestly just use `unknownPlatformsRule`. I think on the
  // whole, these stations listed below are examples where a high-enough
  // percentage of trains run through to justify still having platform rules.
  [stop.EPPING]: terminusStationPlatformRuleExemption,
  [stop.HEIDELBERG]: terminusStationPlatformRuleExemption,
  [stop.MOOROOLBARK]: terminusStationPlatformRuleExemption,
  [stop.MORDIALLOC]: terminusStationPlatformRuleExemption,

  // Some night-network services at Caulfield use the island platform.
  [stop.CAULFIELD]: caulfieldPlatformRuleExemption,

  // North Melbourne is truly a free-for-all.
  [stop.NORTH_MELBOURNE]: () => true,

  // Some weird stuff going on at these stations. I'm hoping it'll just go away.
  // I don't like my chances though :/
  [stop.CLIFTON_HILL]: temporaryExceptionExpiringOn("2027-01-30"),
  [stop.UPPER_FERNTREE_GULLY]: temporaryExceptionExpiringOn("2027-01-30"),
};

type OffencesList = { stopId: number; example: string }[];

export function comparePlatformRules({
  gtfsSystem,
  stops,
  issues,
}: {
  gtfsSystem: GtfsSystem;
  stops: readonly StopConfig[];
  issues: IssueCollector;
}) {
  const missingPlatforms: OffencesList = [];
  const incorrectPlatforms: OffencesList = [];

  const trips = gtfsSystem.requireFeed().scheduleData.allTrips();

  for (const trip of trips) {
    const result = findMovementWithBadPlatform(trip);
    if (result == null) continue;

    const { issueType, movement, gtfsPosition, rulePosition } = result;

    if (issueType === "missing") {
      missingPlatforms.push({
        stopId: movement.stopId,
        example: `"${trip.gtfsTripId}"`,
      });
    } else if (issueType === "incorrect") {
      const gtfsPlatformName =
        getPositionName(movement.stopId, gtfsPosition, stops) ??
        `Position #${gtfsPosition}`;

      const rulePlatformName =
        getPositionName(movement.stopId, rulePosition, stops) ??
        `Position #${rulePosition}`;

      incorrectPlatforms.push({
        stopId: movement.stopId,
        example: `"${trip.gtfsTripId}" has ${gtfsPlatformName} in GTFS, but the rule gives ${rulePlatformName}`,
      });
    } else {
      assertNever(issueType);
    }
  }

  formatIntoIssues(
    issues,
    missingPlatforms,

    "Narrow platform rules",
    (stopName, noun, example) =>
      `${stopName}: ${noun} not assigned a platform (e.g. ${example}).`,
  );

  formatIntoIssues(
    issues,
    incorrectPlatforms,

    "Incorrect platform rules",
    (stopName, noun, example) =>
      `${stopName}: ${noun} given incorrect platform (e.g. ${example}).`,
  );
}

function findMovementWithBadPlatform(trip: GtfsScheduledTrip) {
  for (const movement of trip.movements) {
    if (movement.type === "passing") continue;

    const rule = platformRulesMapping[movement.stopId];

    // A unit test already confirms that every stop has an entry in the mapping.
    if (rule == null || rule === unknownPlatformsRule) continue;

    const ruleOutput = rule({
      lineIds: trip.lineIds,
      serviceTags: Tags.build(trip.serviceTags),
      terminusStopId: trip.termination.stopId,
    });

    const gtfsPosition = movement.positionId ?? null;
    const rulePosition = ruleOutput?.id ?? null;

    if (rulePosition == null) {
      return {
        issueType: "missing" as const,
        movement,
        gtfsPosition,
        rulePosition,
      };
    } else if (gtfsPosition != null && rulePosition !== gtfsPosition) {
      const exemptionRule = exemptionRules[movement.stopId];
      const exemptionContext = { trip, movement, gtfsPosition, rulePosition };
      const isExempt = exemptionRule?.(exemptionContext) ?? false;
      if (isExempt) continue;

      return {
        issueType: "incorrect" as const,
        movement,
        gtfsPosition,
        rulePosition,
      };
    }
  }

  return null;
}

function formatIntoIssues(
  issues: IssueCollector,
  list: OffencesList,
  category: string,
  formatFunc: (stopName: string, noun: string, example: string) => string,
) {
  const groupedByStop = groupBy(list, (x) => x.stopId);

  for (const { group, items } of groupedByStop) {
    const stopId = group;
    const stopName = getStopName(stopId, stops) ?? `Stop #${stopId}`;

    const noun = items.length === 1 ? "1 trip" : `${items.length} trips`;
    const example = itsOk(items[0]).example;

    issues.add({
      category: category,
      message: formatFunc(stopName, noun, example),
    });
  }
}
