import {
  automaticLineFilterSortOrder,
  DepartureFilterExpression,
  DepartureFilterExpressionClause,
  LINE_TAG_FILTER_BUILDER,
  type StopDefaultDepartureFeedConfig,
  type StopDepartureFiltersConfig,
  type StopFiltersAndFeedsConfig,
} from "corequery";
import type { CustomContext } from "../index.js";
import { nonNull } from "@dan-schel/js-utils";
import { createLineFilter } from "./utils/line-filters.js";
import * as lineTag from "../lines/line-tags.js";

const serviceTypeFilterKey = "service-type";

const regional: StopDefaultDepartureFeedConfig = {
  name: "Regional trains",
  desiredCount: 5,
  filter: new DepartureFilterExpression([
    new DepartureFilterExpressionClause(serviceTypeFilterKey, [
      lineTag.REGIONAL.toFixed(),
    ]),
  ]),
};

const suburban: StopDefaultDepartureFeedConfig = {
  name: "Suburban trains",
  desiredCount: 5,
  filter: new DepartureFilterExpression([
    new DepartureFilterExpressionClause(serviceTypeFilterKey, [
      lineTag.SUBURBAN.toFixed(),
    ]),
  ]),
};

export function createSouthernCrossFiltersAndFeeds(
  stopId: number,
): StopFiltersAndFeedsConfig<CustomContext> {
  const filters: StopDepartureFiltersConfig<CustomContext> = {
    lines: "off",
    positions: "off",

    customGroups: [
      createLineFilter({
        stopId: stopId,
        lineResolution: "next-service-if-applicable",
        forceSingleList: true,
      }),

      {
        key: serviceTypeFilterKey,
        name: "By service type",
        functionBuilder: LINE_TAG_FILTER_BUILDER,
        items: [
          {
            value: lineTag.REGIONAL.toFixed(),
            name: "Regional trains",
            nameWithinGroup: "Regional",
          },
          {
            value: lineTag.SUBURBAN.toFixed(),
            name: "Suburban trains",
            nameWithinGroup: "Suburban",
          },
        ],
        forceSingleList: true,
        sortOrder: automaticLineFilterSortOrder + 0.5,
      },

      // TODO: Southern Cross needs special platform filters, to combine
      // platforms 16, 16A, and 16B into a single "Platform 16" filter option.
    ].filter(nonNull),
  };

  return {
    filters,
    defaultFeeds: [regional, suburban],
  };
}
