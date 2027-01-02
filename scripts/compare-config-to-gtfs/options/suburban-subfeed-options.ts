import type { ComparisonOptions } from "../comparison-options.js";
import * as line from "../../../src/config/corequery/lines/line-ids.js";
import * as stop from "../../../src/config/corequery/stops/stop-ids.js";
import { isPresent } from "@dan-schel/js-utils";
import { NONSENSE_GTFS_STOP_ID_REGEX } from "../../utils/gtfs/magic-values.js";
import { stopGtfsIds } from "../../../src/config/gtfs/stop-gtfs-ids.js";
import { caulfieldPlatformRuleExemption } from "./caulfield-platform-rule-exemption.js";
import {
  createTemporaryExceptionExpiringOn,
  terminusStationPlatformRuleExemption,
} from "../stop/utils/platform-rule-exemptions.js";

export const suburbanSubfeedOptions: ComparisonOptions = {
  lines: {
    [line.CITY_CIRCLE]: {
      // City Circle drops out of the suburban GTFS feed at times, but we still
      // want to keep it mapped in the config.
      ignoreNotFoundInGtfs: true,
    },
  },

  stops: {
    all: {
      // We're not mapping the "vic:rail:ABC_[...]" codes at the moment. They're
      // the "decision point" type ones that seem to be points in the station
      // complex (for navigation?), not actual stops/platforms served by trains.
      ignoreIdMissingFromConfig: (node) =>
        !isPresent(node.platform_code) &&
        NONSENSE_GTFS_STOP_ID_REGEX.test(node.stop_id),

      // The replacement bus IDs seem to come and go. As services actually serve
      // these IDs (and we might want to display replacement bus stuff someday),
      // I'm choosing to map them instead of ignoring them.
      ignoredIdsMissingFromGtfs: Object.values(stopGtfsIds).flatMap(
        (x) => x.suburban?.replacementBus ?? [],
      ),
    },

    [stop.JOLIMONT]: {
      // Appears as "Jolimont-MCG" in GTFS.
      ignoreNameMismatch: true,
    },

    [stop.ST_ALBANS]: {
      // Appears as "St Albans Railway Station (St Albans)" in GTFS.
      ignoreNameMismatch: true,
    },

    [stop.FLEMINGTON_RACECOURSE]: {
      // Flemington Racecourse line stations disappear from the GTFS data
      // sometimes.
      ignoreNotFoundInGtfs: true,

      // Sometimes Flemington Racecourse disappears from the GTFS data entirely,
      // and sometimes just the platforms do.
      ignoredIdsMissingFromGtfs: [
        ...getReplacementBusIdsFor(stop.FLEMINGTON_RACECOURSE),
        "15524",
        "15525",
      ],
    },

    [stop.SHOWGROUNDS]: {
      // Flemington Racecourse line stations disappear from the GTFS data
      // sometimes.
      ignoreNotFoundInGtfs: true,

      // Sometimes Showgrounds disappears from the GTFS data entirely, and
      // sometimes just the platforms do.
      ignoredIdsMissingFromGtfs: [
        ...getReplacementBusIdsFor(stop.SHOWGROUNDS),
        "15526",
      ],
    },

    [stop.SOUTHERN_CROSS]: {
      // This is platform 8, which disappears with the Flemington Racecourse
      // line sometimes. I guess that makes sense.
      ignoredIdsMissingFromGtfs: [
        ...getReplacementBusIdsFor(stop.SOUTHERN_CROSS),
        "22187",
      ],
    },
  },

  platformRuleExemptions: {
    // These are all examples of stations where the vast majority of trains run
    // through, and consistent rules define which platforms they use, but some
    // trains terminate and don't follow those rules.
    //
    // I could consider just exempting all terminating/originating movements
    // from linting, but stations where trains always/very frequently terminate
    // should honestly just use `unknownPlatformsRule`. I think on the whole,
    // the stations listed below are examples where a high-enough percentage of
    // trains run through to justify still having platform rules.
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
    [stop.CLIFTON_HILL]: createTemporaryExceptionExpiringOn("2027-01-30"),
    [stop.UPPER_FERNTREE_GULLY]:
      createTemporaryExceptionExpiringOn("2027-01-30"),
  },
};

function getReplacementBusIdsFor(stopId: number) {
  return stopGtfsIds[stopId]?.suburban?.replacementBus ?? [];
}
