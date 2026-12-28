import { describe, it } from "vitest";
import {
  assertEveryPlatformCovered,
  assertEveryRouteCovered,
} from "./utils.js";
import {
  simpleTwoPlatformsMapping,
  simpleTwoPlatformsRule,
} from "../../../../src/fallback-platforms-system/platform-rules/rules/simple-two-platforms.js";

describe("simpleTwoPlatformsRule", () => {
  it("covers every route", () => {
    assertEveryRouteCovered(simpleTwoPlatformsMapping, simpleTwoPlatformsRule);
  });

  it("covers every platform", () => {
    assertEveryPlatformCovered(
      simpleTwoPlatformsMapping,
      simpleTwoPlatformsRule,
    );
  });
});
