import {
  DepartureFilterExpressionClause,
  unrecognisedFilter,
  type DepartureFilterFunction,
  type DepartureFilterFunctionBuilder,
} from "corequery";
import type { CustomContext } from "../../index.js";
import { parseIntThrow } from "@dan-schel/js-utils";
import * as serviceTag from "../../lines/service-tags.js";

export const nextServiceIfApplicableLineFilterBuilder: DepartureFilterFunctionBuilder<
  CustomContext
> = (app, stopId, clause: DepartureFilterExpressionClause) => {
  if (clause.isValueless()) return unrecognisedFilter;

  const stop = app.stops.require(stopId);

  const groupItems = stop.departureFilters.getValidItemsList(clause.key);
  const validValues = clause.values.filter((x) => groupItems.includes(x));

  const lineIds = validValues.map(parseIntThrow);
  if (lineIds.length === 0) return unrecognisedFilter;

  const func: DepartureFilterFunction = (departure) => {
    // For citybound services which will form a new service at Flinders Street
    // (or Town Hall), use the line of the _next_ service.
    if (
      departure.serviceTags.has(serviceTag.CITYBOUND) &&
      departure.nextServiceOfEntireVehicle != null
    ) {
      const nextServiceLineIds = departure.nextServiceOfEntireVehicle.lineIds;
      return lineIds.some((x) => nextServiceLineIds.includes(x));
    }

    // Otherwise, just behave like a normal line filter.
    return lineIds.some((x) => departure.lineIds.includes(x));
  };

  const amendedClause = clause.withValues(validValues);

  return { func: func, amendedClause: amendedClause };
};
