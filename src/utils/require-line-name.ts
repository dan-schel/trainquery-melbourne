import type { LineConfig } from "corequery";

export function requireLineName(linesId: number, lines: readonly LineConfig[]) {
  const line = lines.find((s) => s.id === linesId)?.name ?? null;
  if (line == null) throw new Error(`Line with ID ${linesId} not found.`);
  return line;
}
