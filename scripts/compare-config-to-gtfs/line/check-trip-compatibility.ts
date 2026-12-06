import type { LineConfig } from "corequery";
import type { IndexedStopTimes } from "./utils/indexed-stop-times.js";
import type { IssueCollector } from "../issue-collector.js";
import { Trip } from "./utils/trip.js";
import {
  UniqueStoppingPatternTracker,
  type UniqueStoppingPattern,
} from "./utils/unique-stopping-pattern-tracker.js";
import { type RouteConfig, Route } from "corequery-gtfs";
import type { FullTripsCsv } from "../../../src/gtfs/retrieval/schedule/csv-schemas.js";
import type { TrainqueryLineGtfsIdCollectionConfig } from "../../../src/gtfs/ids.js";

export function checkLineTripCompatibility({
  config,
  mappedLineIds,
  routes,
  gtfsTrips,
  gtfsStopTimes,
  stopIdMapping,
  getStopName,
  issues,
  isIncompatibleStoppingPatternIgnored,
}: {
  config: LineConfig;
  mappedLineIds: TrainqueryLineGtfsIdCollectionConfig;
  routes: readonly RouteConfig[];
  gtfsTrips: FullTripsCsv;
  gtfsStopTimes: IndexedStopTimes;
  stopIdMapping: Map<string, number>;
  getStopName: (stopId: number) => string | null;
  issues: IssueCollector;
  isIncompatibleStoppingPatternIgnored: (
    pattern: UniqueStoppingPattern,
  ) => boolean;
}) {
  // Find the trips which belong to this line. (Ignore replacement bus trips.
  // Right now TrainQuery is only attempting to model actual train trips.)
  const trips = gtfsTrips
    .filter(
      (t) =>
        mappedLineIds.primary === t.route_id ||
        (mappedLineIds.other ?? []).includes(t.route_id),
    )
    .map((t) =>
      Trip.fromCsv({
        tripCsvRow: t,
        stopTimes: gtfsStopTimes.forTrip(t.trip_id),
        stopIdMapping,
        onUnmappedGtfsStopIdInUse: (stopId) =>
          issues.addUnmappedGtfsStopIdInUse(stopId),
      }),
    );

  const instances = UniqueStoppingPatternTracker.process(trips);

  for (const instance of instances) {
    const hasMatch = routes.some((r) => isCompatible(instance, r));
    const isIgnored = isIncompatibleStoppingPatternIgnored(instance);

    if (hasMatch || isIgnored) continue;

    const formattedInstanceCount = `${instance.tripCount} ${instance.tripCount === 1 ? "instance" : "instances"}`;
    const formattedExampleTripId = `e.g. in trip "${instance.exampleTripId}" on route "${instance.exampleRouteId}"`;
    const formattedStopList = instance.pattern.format(getStopName);

    issues.add({
      category: "Incompatible stopping patterns",
      message: `${formattedInstanceCount} of stopping pattern for ${config.name} (#${config.id}) line, ${formattedExampleTripId}: ${formattedStopList}`,
    });
  }
}

function isCompatible(
  instance: UniqueStoppingPattern,
  route: RouteConfig,
): boolean {
  // Service tags don't matter for what we're doing here!
  const noTagSuccession = (x: readonly number[]) => x;

  return Route.build(route, noTagSuccession).matchesStoppingOrder(
    instance.pattern.stops,
  );
}
