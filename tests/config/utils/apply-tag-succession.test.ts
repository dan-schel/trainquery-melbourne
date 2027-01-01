import { describe, expect, it } from "vitest";
import { applyTagSuccession } from "../../../src/config/utils/apply-tag-succession.js";

describe("applyTagSuccession", () => {
  it("adds transitive successors once, including when rules form a cycle", () => {
    const result = applyTagSuccession([1, 2, 1], {
      1: [3, 2],
      3: [4],
      4: [1],
    });

    // `4` is added only due to `3`, which itself is only added due to `1`.
    expect(result).toEqual([1, 2, 3, 4]);
  });
});
