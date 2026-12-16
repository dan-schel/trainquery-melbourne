import {
  automaticLineFilterKey,
  LINE_FILTER_BUILDER,
  type CustomStopDepartureFilterGroupConfig,
} from "corequery";
import type { CustomContext } from "../../index.js";
import { lineRoutesMapping } from "../../../gtfs/line-routes-mapping.js";
import { parseIntThrow } from "@dan-schel/js-utils";
import { lines } from "../../lines/index.js";
import { requireLineName } from "../../../../utils/require-line-name.js";

export function createLineFilter({
  stopId,
  forceSingleList,
}: {
  stopId: number;
  forceSingleList: boolean;
}): CustomStopDepartureFilterGroupConfig<CustomContext> | null {
  const lineIds = getLineIdsWithStopOnGtfsRoutes(stopId);

  if (lineIds.length < 2) return null;

  const items = lineIds
    .map((id) => {
      const name = requireLineName(id, lines);

      return {
        value: id.toFixed(),
        name: `${name} Line`,
        nameWithinGroup: name,
      };
    })
    .sort((a, b) => a.nameWithinGroup.localeCompare(b.nameWithinGroup));

  return {
    key: automaticLineFilterKey,
    name: "By line",
    functionBuilder: LINE_FILTER_BUILDER,
    items: items,
    forceSingleList: forceSingleList,
  };
}

function getLineIdsWithStopOnGtfsRoutes(stopId: number): number[] {
  const result: number[] = [];

  for (const [lineIdStr, routes] of Object.entries(lineRoutesMapping)) {
    const lineId = parseIntThrow(lineIdStr);

    if (
      routes.some((r) =>
        r.stops.some((s) => s.stopId === stopId && !s.hideUnlessServed),
      )
    ) {
      result.push(lineId);
    }
  }
  return result;
}
