import { parseIntThrow } from "@dan-schel/js-utils";
import { platformRulesMapping } from "../../../../src/fallback-platforms-system/platform-rules/platform-rules-mapping.js";
import type { PlatformRule } from "../../../../src/fallback-platforms-system/platform-rules/types.js";

export function getStopsUsingRule(rule: PlatformRule): readonly number[] {
  return Object.entries(platformRulesMapping)
    .filter(([, r]) => r === rule)
    .map(([stopId]) => parseIntThrow(stopId))
    .sort((a, b) => a - b);
}
