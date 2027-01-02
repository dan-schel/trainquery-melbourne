import { groupBy, itsOk } from "@dan-schel/js-utils";
import type { GtfsSystem } from "corequery-gtfs";
import type { IssueCollector } from "./issue-collector.js";

// Note: One day I'd like to have the trainquery-melbourne project actually post
// parsing errors to Discord or something to get my attention, as soon as they
// happen.
//
// At that point, this check would kinda duplicate what those Discord
// notifications would do, with the disadvantage that it only runs twice a week
// via a GitHub Action. HOWEVER, I'd still like to argue that it's good to keep,
// because it runs as part of CI on every branch, meaning that if and when any
// configuration changes are made which break GTFS parsing in an unexpected way,
// they'll be caught before the code even deploys.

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
