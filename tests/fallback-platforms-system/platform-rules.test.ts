import { readFile } from "node:fs/promises";
import { assert, describe, it } from "vitest";
import { Tags } from "corequery";
import { stops } from "../../src/config/corequery/stops/index.js";
import * as stopId from "../../src/config/corequery/stops/stop-ids.js";
import * as position from "../../src/config/corequery/stops/stop-position-ids.js";
import * as serviceTag from "../../src/config/corequery/lines/service-tags.js";
import {
  directionPlatformRule,
  passthroughPlatformRule,
} from "../../src/fallback-platforms-system/platform-rules/rules.js";
import { platformRulesByStopId } from "../../src/fallback-platforms-system/platform-rules/by-stop-id.js";
import { expectedSortedSourceCode } from "../config/support/expect-sorted-source-code.js";

describe("fallback platform rules", () => {
  it("maps exactly the configured stops", () => {
    const mappedStopIds = Object.keys(platformRulesByStopId).map(Number);
    const configuredStopIds = stops.map((stop) => stop.id);

    assert.equal(mappedStopIds.length, new Set(mappedStopIds).size);
    assert.deepEqual(
      mappedStopIds.sort((a, b) => a - b),
      configuredStopIds.sort((a, b) => a - b),
    );
  });

  it("lists stops alphabetically", async () => {
    const stopNamesByConstant = new Map(
      Object.entries(stopId).map(([constant, id]) => [
        constant,
        stops.find((stop) => stop.id === id)?.name,
      ]),
    );

    await expectedSortedSourceCode(
      "src/fallback-platforms-system/platform-rules/by-stop-id.ts",
      /^\s*\[stop\.([A-Z_]+)\]:/,
      (match) => {
        const constant = match[1];
        if (constant == null) throw new Error("Missing stop constant.");
        const name = stopNamesByConstant.get(constant);
        if (name == null)
          throw new Error(`No configured stop for ${constant}.`);
        return name;
      },
    );
  });

  it("migrates only the supported rules from the reference YAML", async () => {
    const rawYaml = await readFile(
      "src/fallback-platforms-system/platform-rules/raw.yml",
      "utf-8",
    );
    const rulesByStopId = new Map<number, string[]>();

    for (const block of rawYaml.split(/(?=^\d+: # )/m)) {
      const idMatch = block.match(/^(\d+): # /);
      if (idMatch == null) continue;

      const id = Number(idMatch[1]);
      const rules = [...block.matchAll(/^    (\d+): (.+)$/gm)].map(
        ([, platform, rule]) => `${platform}: ${rule}`,
      );
      rulesByStopId.set(id, rules);
    }

    const passthroughExceptions = new Set([
      stopId.ANZAC,
      stopId.TOWN_HALL,
      stopId.STATE_LIBRARY,
      stopId.PARKVILLE,
      stopId.ARDEN,
    ]);

    for (const stop of stops) {
      const rules = rulesByStopId.get(stop.id) ?? [];
      const followsCommonRule =
        rules.length === 2 &&
        rules[0] === "1: direction-up" &&
        rules[1] === "2: direction-down";
      const shouldUseDirectionRule =
        followsCommonRule && !passthroughExceptions.has(stop.id);
      const expectedRule = shouldUseDirectionRule
        ? directionPlatformRule
        : passthroughPlatformRule;

      assert.strictEqual(
        platformRulesByStopId[stop.id],
        expectedRule,
        `${stop.name} (#${stop.id}) has an incorrect platform rule mapping.`,
      );
      assert(
        rulesByStopId.has(stop.id) || !shouldUseDirectionRule,
        `${stop.name} (#${stop.id}) uses a rule not present in the YAML.`,
      );
    }

    for (const id of rulesByStopId.keys()) {
      assert(
        stops.some((stop) => stop.id === id),
        `YAML references unconfigured stop #${id}.`,
      );
    }
  });

  it("matches citybound and outbound services to platforms 1 and 2", () => {
    assert.deepEqual(
      directionPlatformRule(createContext([serviceTag.CITYBOUND])),
      { id: position.PLATFORM_1, confidence: "low" },
    );
    assert.deepEqual(
      directionPlatformRule(createContext([serviceTag.OUTBOUND])),
      { id: position.PLATFORM_2, confidence: "low" },
    );
    assert.equal(directionPlatformRule(createContext([])), null);
    assert.equal(
      directionPlatformRule(
        createContext([serviceTag.CITYBOUND, serviceTag.OUTBOUND]),
      ),
      null,
    );
  });
});

function createContext(serviceTags: number[]) {
  return {
    lineIds: [],
    serviceTags: Tags.build(serviceTags, {}),
    terminusStopId: stopId.SOUTHERN_CROSS,
  };
}
