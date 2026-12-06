import type { StopConfig } from "corequery";

export function getPositionName(
  stopId: number,
  positionId: number,
  stops: readonly StopConfig[],
) {
  const stop = stops.find((s) => s.id === stopId);
  if (stop == null) return null;

  return (
    stop.positions.find((p) => p.stopPositionId === positionId)?.name ?? null
  );
}
