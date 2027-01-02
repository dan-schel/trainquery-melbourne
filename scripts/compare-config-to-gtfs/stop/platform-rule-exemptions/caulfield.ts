import type { IncorrectPlatformRuleExemption } from "./types.js";
import * as position from "../../../../src/config/corequery/stops/stop-position-ids.js";
import { terminusStationPlatformRuleExemption } from "./terminus-station.js";

const TIME_0730AM = 7 * 60 * 60 + 30 * 60;
const TIME_0830PM = 20 * 60 * 60 + 30 * 60;

export const caulfieldPlatformRuleExemption: IncorrectPlatformRuleExemption = (
  context,
) => {
  if (terminusStationPlatformRuleExemption(context)) return true;

  const { movement, gtfsPosition: fromGtfs, rulePosition: fromRule } = context;

  const secondOfDay = movement.timeRelevantToDeparturesAlgorithm.secondOfDay;
  const isOvernight = secondOfDay < TIME_0730AM || secondOfDay >= TIME_0830PM;

  const movedToIslandPlatform =
    (fromRule === position.PLATFORM_1 && fromGtfs === position.PLATFORM_2) ||
    (fromRule === position.PLATFORM_4 && fromGtfs === position.PLATFORM_3);

  return isOvernight && movedToIslandPlatform;
};
