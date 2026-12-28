import { arraysMatch, parseIntThrow } from "@dan-schel/js-utils";

import { assert } from "vitest";
import { lineRoutesMapping } from "../../../src/config/gtfs/line-routes-mapping.js";
import { platformRulesMapping } from "../../../src/fallback-platforms-system/platform-rules/platform-rules-mapping.js";
import {
  convertToLineMapping,
  type LineTagMapping,
} from "../../../src/fallback-platforms-system/platform-rules/build-line-tag-service-tag-rule.js";
import type { PlatformRule } from "../../../src/fallback-platforms-system/platform-rules/types.js";
import { Tags } from "corequery";
import { serviceTagSuccession } from "../../../src/config/corequery/lines/service-tag-succession.js";
import { stops } from "../../../src/config/corequery/stops/index.js";

const allRoutes = Object.entries(lineRoutesMapping).flatMap(
  ([lineIdStr, routes]) => {
    const lineId = parseIntThrow(lineIdStr);
    return routes.map((r) => ({
      lineId,
      ...r,
      serviceTags: Tags.build(r.serviceTags, serviceTagSuccession),
    }));
  },
);

export function assertEveryRouteCovered({
  mapping,
  rule,
  exemptions = {},
}: {
  mapping: LineTagMapping;
  rule: PlatformRule;
  exemptions?: Readonly<Record<number, readonly number[]>>;
}) {
  const lineMapping = convertToLineMapping(mapping);

  for (const stopId of getStopsUsingRule(rule)) {
    const routesThroughStop = allRoutes.filter((r) =>
      r.stops.some((s) => s.stopId === stopId),
    );

    const exemptionsForStop = exemptions[stopId] ?? [];

    for (const route of routesThroughStop) {
      if (exemptionsForStop.includes(route.lineId)) continue;

      const innerMapping = lineMapping[route.lineId];
      assert(
        innerMapping != null,
        `Nothing covers line #${route.lineId} (stop #${stopId}).`,
      );

      if (typeof innerMapping === "number") continue;

      const coveredServiceTags = Object.keys(innerMapping).map(parseIntThrow);
      assert(
        coveredServiceTags.some((tag) => route.serviceTags.has(tag)),
        `There exists a route at stop #${stopId} where no service tags are covered by this rule.`,
      );
    }
  }
}

export function assertEveryPlatformCovered(
  mapping: LineTagMapping,
  rule: PlatformRule,
) {
  const platformIdsInMapping = Object.entries(mapping).flatMap(([, x]) =>
    typeof x === "number" ? [x] : Object.values(x),
  );

  for (const stopId of getStopsUsingRule(rule)) {
    const stop = stops.find((s) => s.id === stopId);

    // We already check in `platform-rules-mapping.test.ts` that every mapped
    // stop actually exists, so no need to double that up here.
    if (stop == null) return null;

    const platformsIdsAtStop = stop.positions.map((p) => p.stopPositionId);

    assert(
      arraysMatch(platformIdsInMapping, platformsIdsAtStop),
      `Mismatch between platforms at stop #${stopId} and this mapping.`,
    );
  }
}

export function getStopsUsingRule(rule: PlatformRule): readonly number[] {
  return Object.entries(platformRulesMapping)
    .filter(([, r]) => r === rule)
    .map(([stopId]) => parseIntThrow(stopId))
    .sort((a, b) => a - b);
}
