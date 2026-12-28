import type { PlatformRule } from "../types.js";
import * as position from "../../../config/corequery/stops/stop-position-ids.js";

export const singlePlatformRule: PlatformRule = () => {
  return {
    id: position.PLATFORM_1,
    confidence: "low",
  };
};

export const singlePlatformRulePlatform2: PlatformRule = () => {
  return {
    id: position.PLATFORM_2,
    confidence: "low",
  };
};
