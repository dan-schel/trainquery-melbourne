import type { IncorrectPlatformRuleExemption } from "./types.js";

export const terminusStationPlatformRuleExemption: IncorrectPlatformRuleExemption =
  (context) => {
    return context.movement.type !== "regular";
  };
