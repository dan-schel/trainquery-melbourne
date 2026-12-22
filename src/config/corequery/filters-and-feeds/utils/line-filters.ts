import {
  automaticLineFilterKey,
  automaticLineFilterSortOrder,
  LINE_FILTER_BUILDER,
  type CustomStopDepartureFilterGroupConfig,
  type DepartureFilterFunctionBuilder,
} from "corequery";
import type { CustomContext } from "../../index.js";
import { filterableStops } from "./filterable-stops.js";
import { parseIntThrow } from "@dan-schel/js-utils";
import { lines } from "../../lines/index.js";
import { requireLineName } from "../../../../utils/require-line-name.js";
import { nextServiceIfApplicableLineFilterBuilder } from "./next-service-if-applicable-line-filter-builder.js";

type LineResolutionType = "regular" | "next-service-if-applicable";

const functionBuilders: Record<
  LineResolutionType,
  DepartureFilterFunctionBuilder<CustomContext>
> = {
  "regular": LINE_FILTER_BUILDER,
  "next-service-if-applicable": nextServiceIfApplicableLineFilterBuilder,
};

export function createLineFilter({
  stopId,
  lineResolution,
  forceSingleList,
}: {
  stopId: number;
  lineResolution: LineResolutionType;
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
    functionBuilder: functionBuilders[lineResolution],
    items: items,
    forceSingleList: forceSingleList,
    sortOrder: automaticLineFilterSortOrder,
  };
}

function getLineIdsWithStopOnGtfsRoutes(stopId: number): number[] {
  const result: number[] = [];

  for (const [lineIdStr, stops] of Object.entries(filterableStops)) {
    const lineId = parseIntThrow(lineIdStr);

    if (stops.includes(stopId)) {
      result.push(lineId);
    }
  }
  return result;
}
