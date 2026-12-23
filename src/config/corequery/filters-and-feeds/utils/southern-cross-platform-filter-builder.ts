import {
  DepartureFilterExpressionClause,
  unrecognisedFilter,
  type DepartureFilterFunction,
  type DepartureFilterFunctionBuilder,
} from "corequery";
import type { CustomContext } from "../../index.js";
import { SOUTHERN_CROSS } from "../../stops/stop-ids.js";
import { southernCrossPlatforms } from "./southern-cross-platforms.js";

export const southernCrossPlatformFilterBuilder: DepartureFilterFunctionBuilder<
  CustomContext
> = (app, stopId, clause: DepartureFilterExpressionClause) => {
  if (clause.isValueless()) return unrecognisedFilter;
  if (stopId !== SOUTHERN_CROSS) return unrecognisedFilter;

  const stop = app.stops.require(stopId);
  const groupItems = stop.departureFilters.getValidItemsList(clause.key);
  const validValues = clause.values.filter((x) => groupItems.includes(x));

  const chosenPlatforms = validValues.map((x) => {
    const mapping = southernCrossPlatforms[x];

    // Shouldn't happen, as the "valid items" in the filter are derived from the
    // `southernCrossPlatforms` const too.
    if (mapping == null) {
      throw new Error(`Platform ${x} considered valid despite no mapping.`);
    }

    return mapping;
  });
  const positionIds = chosenPlatforms.flat();

  const func: DepartureFilterFunction = (departure) => {
    const position = departure.movement.currentPosition;
    if (position == null) return false;

    return positionIds.includes(position.id);
  };

  const amendedClause = clause.withValues(validValues);

  return { func: func, amendedClause: amendedClause };
};
