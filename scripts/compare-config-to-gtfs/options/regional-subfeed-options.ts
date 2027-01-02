import type { ComparisonOptions } from "../comparison-options.js";
import * as stop from "../../../src/config/corequery/stops/stop-ids.js";
import { isPresent } from "@dan-schel/js-utils";
import { NONSENSE_GTFS_STOP_ID_REGEX } from "../../utils/gtfs/magic-values.js";
import { stopGtfsIds } from "../../../src/config/gtfs/stop-gtfs-ids.js";

export const regionalSubfeedOptions: ComparisonOptions = {
  // The regional subfeed sometimes includes some Pakenham line trips,
  // which obviously duplicate trips in the suburban subfeed, and
  // therefore should be dropped.
  ignoredGtfsRouteIdsMissingFromConfig: ["aus:vic:vic-01-vPK:"],
  ignoreTripNotAssignedToALine: (trip) =>
    trip.routeId === "aus:vic:vic-01-vPK:",

  stops: {
    all: {
      // We're not mapping the "vic:rail:ABC_[...]" codes at the moment. They're
      // the "decision point" type ones that seem to be points in the station
      // complex (for navigation?), not actual stops/platforms served by trains.
      ignoreIdMissingFromConfig: (node) =>
        !isPresent(node.platform_code) &&
        NONSENSE_GTFS_STOP_ID_REGEX.test(node.stop_id),

      // The replacement bus IDs seem to come and go, even in the regional
      // subfeed!
      ignoredIdsMissingFromGtfs: Object.values(stopGtfsIds).flatMap(
        (x) => x.regional?.replacementBus ?? [],
      ),
    },

    // The Gippsland line uses East Pakenham occasionally.
    [stop.EAST_PAKENHAM]: {
      ignoreNotFoundInGtfs: true,
    },

    // The Geelong line uses Werribee occasionally.
    [stop.WERRIBEE]: {
      ignoreNotFoundInGtfs: true,
    },
  },
};
