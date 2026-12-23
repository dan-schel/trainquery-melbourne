import { describe, expect, it } from "vitest";
import { southernCrossPlatforms } from "../../../../../src/config/corequery/filters-and-feeds/utils/southern-cross-platforms.js";
import { SOUTHERN_CROSS } from "../../../../../src/config/corequery/stops/stops.js";

describe("southernCrossPlatforms", () => {
  it("contains exactly the position IDs configured for Southern Cross", () => {
    const result = Object.values(southernCrossPlatforms)
      .flat()
      .sort((a, b) => a - b);

    const expected = SOUTHERN_CROSS.positions
      .map((x) => x.stopPositionId)
      .sort((a, b) => a - b);

    expect(result).toEqual(expected);
  });
});
