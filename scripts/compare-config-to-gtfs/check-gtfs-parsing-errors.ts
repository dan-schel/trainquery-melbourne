import { groupBy, itsOk } from "@dan-schel/js-utils";
import type { GtfsSystem } from "corequery-gtfs";
import type { IssueCollector } from "./issue-collector.js";

export function checkGtfsParsingErrors({
  gtfsSystem,
  issues,
}: {
  gtfsSystem: GtfsSystem;
  issues: IssueCollector;
}) {
  const errors = gtfsSystem.scheduleParsingErrors.filter(
    (x) => x.severity === "error",
  );

  const groupedErrors = groupBy(errors, (x) => x.type);

  for (const group of groupedErrors) {
    const example = itsOk(group.items[0]).formatDebugMessage();

    issues.add({
      category: "GTFS parsing errors",
      message: `${group.items.length} ${group.group}: ${example}`,
    });
  }
}
