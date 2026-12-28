import { describe, it } from "vitest";
import {
  assertEveryPlatformCovered,
  assertEveryRouteCovered,
} from "./utils.js";
import {
  metroTunnelPlatformsMapping,
  metroTunnelPlatformsRule,
} from "../../../../src/fallback-platforms-system/platform-rules/rules/metro-tunnel-platforms.js";

describe("cityLoopPlatformsRule", () => {
  it("covers every route", () => {
    assertEveryRouteCovered(
      metroTunnelPlatformsMapping,
      metroTunnelPlatformsRule,
    );
  });

  it("covers every platform", () => {
    assertEveryPlatformCovered(
      metroTunnelPlatformsMapping,
      metroTunnelPlatformsRule,
    );
  });
});
