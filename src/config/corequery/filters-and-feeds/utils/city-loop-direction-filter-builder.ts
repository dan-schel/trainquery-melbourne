import {
  DepartureFilterExpressionClause,
  unrecognisedFilter,
  type DepartureFilterFunction,
  type DepartureFilterFunctionBuilder,
} from "corequery";
import type { CustomContext } from "../../index.js";
import { parseIntThrow } from "@dan-schel/js-utils";
import { cityLoopDirections } from "./city-loop-directions.js";

export const cityLoopDirectionFilterBuilder: DepartureFilterFunctionBuilder<
  CustomContext
> = (app, stopId, clause: DepartureFilterExpressionClause) => {
  if (clause.isValueless()) return unrecognisedFilter;

  const directionMapping = cityLoopDirections[stopId];
  if (directionMapping == null) return unrecognisedFilter;

  const stop = app.stops.require(stopId);

  const groupItems = stop.departureFilters.getValidItemsList(clause.key);
  const validValues = clause.values.filter((x) => groupItems.includes(x));

  const towardStopIds = validValues.map(parseIntThrow);
  if (towardStopIds.length === 0) return unrecognisedFilter;

  const chosenDirections = towardStopIds.map((id) => {
    const mapping = directionMapping[id];

    // Shouldn't happen, as the "valid items" in the filter are derived from the
    // `cityLoopDirections` const too.
    if (mapping == null) {
      throw new Error(`Stop ID ${id} considered valid despite no mapping.`);
    }

    return mapping;
  });

  const func: DepartureFilterFunction = (departure) => {
    return chosenDirections.some(
      (d) =>
        d.lineIds.some((x) => departure.lineIds.includes(x)) &&
        departure.serviceTags.has(d.serviceTags),
    );
  };

  const amendedClause = clause.withValues(validValues);

  return { func: func, amendedClause: amendedClause };
};
