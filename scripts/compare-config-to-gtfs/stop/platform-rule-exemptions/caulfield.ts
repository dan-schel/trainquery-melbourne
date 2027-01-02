import type { IncorrectPlatformRuleExemption } from "./types.js";
import * as position from "../../../../src/config/corequery/stops/stop-position-ids.js";
import { terminusStationPlatformRuleExemption } from "./terminus-station.js";

const TIME_7_30_AM = 7 * 60 * 60 + 30 * 60;
const TIME_10_PM = 22 * 60 * 60;

export const caulfieldPlatformRuleExemption: IncorrectPlatformRuleExemption = (
  context,
) => {
  if (terminusStationPlatformRuleExemption(context)) return true;

  const { movement, rulePosition: from, gtfsPosition: to } = context;

  const secondOfDay = movement.timeRelevantToDeparturesAlgorithm.secondOfDay;
  const isOvernight = secondOfDay < TIME_7_30_AM || secondOfDay >= TIME_10_PM;

  const movedToIslandPlatform =
    (from === position.PLATFORM_1 && to === position.PLATFORM_2) ||
    (from === position.PLATFORM_4 && to === position.PLATFORM_3);

  return isOvernight && movedToIslandPlatform;
};
