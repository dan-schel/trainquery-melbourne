import type { ServicePosition, Tags } from "corequery";

export type PlatformGuesstimationContext = {
  lineIds: readonly number[];
  serviceTags: Tags;
  terminusStopId: number;

  // ... and whatever else is needed to accurately guess platforms. Obviously
  // whatever's put here needs to be available in the lightweight departure, so
  // that's the main limiting factor.
};

export type PlatformRule = (
  context: PlatformGuesstimationContext,
) => ServicePosition | null;
