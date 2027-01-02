import * as line from "../../../../src/config/corequery/lines/line-ids.js";
import * as position from "../../../../src/config/corequery/stops/stop-position-ids.js";
import { terminusStationPlatformRuleExemption } from "./terminus-station.js";
import type { IncorrectPlatformRuleExemption } from "./types.js";

const TIME_8_45_PM = 20 * 60 * 60 + 45 * 60;
const TIME_1_AM = 60 * 60;

export const cliftonHillPlatformRuleExemption: IncorrectPlatformRuleExemption =
  (context) => {
    if (terminusStationPlatformRuleExemption(context)) return true;

    const { trip, movement, rulePosition: from, gtfsPosition: to } = context;

    const secondOfDay = movement.timeRelevantToDeparturesAlgorithm.secondOfDay;
    const isEvening = secondOfDay >= TIME_8_45_PM || secondOfDay < TIME_1_AM;

    const isHurstbridgeLine = trip.lineIds.includes(line.HURSTBRIDGE);

    const movedToPlatform1 =
      from === position.PLATFORM_2 && to === position.PLATFORM_1;

    return isHurstbridgeLine && isEvening && movedToPlatform1;
  };
