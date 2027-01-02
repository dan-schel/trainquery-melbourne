import { type LineConfig, type StopConfig } from "corequery";
import type { ComparisonOptions } from "./comparison-options.js";
import { IssueCollector } from "./issue-collector.js";
import { compareLines } from "./line/index.js";
import { compareStops } from "./stop/index.js";
import { GtfsSystem, type GtfsConfig } from "corequery-gtfs";
import { getStopName } from "../../src/utils/get-stop-name.js";
import type { FullGtfsFeedCsv } from "../../src/gtfs/retrieval/schedule/csv-schemas.js";
import { comparePlatformRules } from "./stop/compare-platform-rules.js";
import { checkGtfsParsingErrors } from "./check-gtfs-parsing-errors.js";
import type {
  TrainqueryLineGtfsIdsConfig,
  TrainqueryStopGtfsIdsConfig,
} from "../../src/gtfs/ids.js";

export function compareSubfeed({
  stops,
  lines,
  stopGtfsIdsConfig,
  lineGtfsIdsConfig,
  gtfsConfig,
  gtfsFeed,
  issues,
  options,
}: {
  stops: readonly StopConfig[];
  lines: readonly LineConfig[];
  stopGtfsIdsConfig: TrainqueryStopGtfsIdsConfig;
  lineGtfsIdsConfig: TrainqueryLineGtfsIdsConfig;
  gtfsConfig: GtfsConfig;
  gtfsFeed: FullGtfsFeedCsv;
  issues: IssueCollector;
  options: ComparisonOptions;
}) {
  compareStops({
    stops,
    stopGtfsIdsConfig,
    gtfsStops: gtfsFeed.stops,
    issues,

    getOptionsForStop: (stopId) => ({
      ...options.stops?.all,
      ...options.stops?.[stopId],
    }),

    isStopMissingFromConfigIgnored: (n) =>
      options.ignoredParentGtfsStopIdsMissingFromConfig?.includes(n.stop_id) ??
      false,
  });

  compareLines({
    lines,
    lineGtfsIdsConfig,
    routes: gtfsConfig.lineRoutesMapping,
    gtfsRoutes: gtfsFeed.routes,
    gtfsTrips: gtfsFeed.trips,
    gtfsStopTimes: gtfsFeed.stopTimes,
    stopGtfsIdsConfig,

    getStopName: (stopId) => getStopName(stopId, stops),

    issues,

    getOptionsForLine: (lineId) => ({
      ...options.lines?.all,
      ...options.lines?.[lineId],
    }),

    isLineMissingFromConfigIgnored: (n) =>
      options.ignoredGtfsRouteIdsMissingFromConfig?.includes(n.route_id) ??
      false,

    isTripNotAssignedToALineIgnored: (trip) =>
      options.ignoreTripNotAssignedToALine?.(trip) ?? false,
  });

  const gtfsSystem = GtfsSystem.build(gtfsConfig);
  gtfsSystem.onNewScheduleData(gtfsFeed, { tripUpdates: [] });

  checkGtfsParsingErrors({ gtfsSystem, issues });
  comparePlatformRules({
    gtfsSystem,
    stops,
    issues,
    exemptionRules: options.platformRuleExemptions ?? {},
  });
}
