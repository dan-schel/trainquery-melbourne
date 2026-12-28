import { describe, it } from "vitest";
import {
  assertEveryPlatformCovered,
  assertEveryRouteCovered,
} from "./utils.js";
import {
  cityLoopPlatformsMapping,
  cityLoopPlatformsRule,
} from "../../../../src/fallback-platforms-system/platform-rules/rules/city-loop-platforms.js";

describe("cityLoopPlatformsRule", () => {
  it("covers every route", () => {
    assertEveryRouteCovered(cityLoopPlatformsMapping, cityLoopPlatformsRule);
  });

  it("covers every platform", () => {
    assertEveryPlatformCovered(cityLoopPlatformsMapping, cityLoopPlatformsRule);
  });
});
