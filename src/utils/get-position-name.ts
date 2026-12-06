import type { StopConfig } from "corequery";

export function getPositionName(
  stopId: number,
  positionId: number,
  stops: readonly StopConfig[],
) {
  const stop = stops.find((s) => s.id === stopId);
  if (stop == null) return null;

  const position = stop.positions.find((p) => p.stopPositionId === positionId);
  if (position == null) return null;

  return `Platform ${position.name}`;
}
