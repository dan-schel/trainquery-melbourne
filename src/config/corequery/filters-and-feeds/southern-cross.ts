import {
  automaticLineFilterSortOrder,
  automaticPositionFilterKey,
  automaticPositionFilterSortOrder,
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
import { southernCrossPlatformFilterBuilder } from "./utils/southern-cross-platform-filter-builder.js";
import { southernCrossPlatforms } from "./utils/southern-cross-platforms.js";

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

      // TODO: Direction filters would be nice for Southern Cross. They'll
      // probably need to be like the City Loop ones, i.e.:
      // - Towards North Melbourne (and Footscray?)
      // - Towards Flagstaff
      // - Towards Flinders Street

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

      {
        key: automaticPositionFilterKey,
        name: "By platform",
        functionBuilder: southernCrossPlatformFilterBuilder,

        items: Object.entries(southernCrossPlatforms).map(([key]) => ({
          name: `Platform ${key}`,
          nameWithinGroup: `${key}`,
          value: key,
        })),

        forceSingleList: true,
        sortOrder: automaticPositionFilterSortOrder,
        buttonStyle: "large" as const,
        infoString:
          "Using these filters will also hide any trains with an unknown platform.",
      },
    ].filter(nonNull),
  };

  return {
    filters,
    defaultFeeds: [regional, suburban],
  };
}
