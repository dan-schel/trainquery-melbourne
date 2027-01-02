import "temporal-polyfill/global";
import { env } from "./env.js";
import { withGtfsCsvs } from "../../src/gtfs/retrieval/schedule/with-gtfs-csvs.js";
import { readGtfsCsvs } from "../../src/gtfs/retrieval/schedule/read-gtfs-csvs.js";
import { IssueCollector } from "./issue-collector.js";
import { extractConfigForSubfeed } from "./extract-config-for-subfeed.js";
import { compareSubfeed } from "./compare-subfeed.js";
import { suburbanSubfeedOptions } from "./options/suburban-subfeed-options.js";
import { regionalSubfeedOptions } from "./options/regional-subfeed-options.js";
import { reportToGithub } from "./output-to-github/report-to-github.js";
import { GithubClient } from "./output-to-github/github-client.js";
import { createGithubIssueFlag } from "./output-to-github/constants.js";

// TODO: There's probably bits of this linting process which are general (not
// Melbourne-specific). One day we could consider moving this to the
// corequery-gtfs package rather than having it here.

async function main() {
  const args = process.argv.slice(2);
  const outputToGithub = args.includes(createGithubIssueFlag);

  console.log("Downloading/parsing GTFS data...");
  const gtfsData = await withGtfsCsvs(env.RELAY_KEY, readGtfsCsvs);

  console.log("Checking for issues (suburban)...");
  const suburbanIssues = new IssueCollector();
  compareSubfeed({
    ...extractConfigForSubfeed("suburban"),
    gtfsFeed: gtfsData.suburban,
    issues: suburbanIssues,
    options: suburbanSubfeedOptions,
  });

  console.log("Checking for issues (regional)...");
  const regionalIssues = new IssueCollector();
  compareSubfeed({
    ...extractConfigForSubfeed("regional"),
    gtfsFeed: gtfsData.regional,
    issues: regionalIssues,
    options: regionalSubfeedOptions,
  });

  if (outputToGithub) {
    const githubClient = GithubClient.fromEnv(env);
    await reportToGithub(githubClient, suburbanIssues, regionalIssues);

    // We DON'T want an ❌ against the action maintaining the github issue,
    // unless the action itself fails.
    process.exit(0);
  } else {
    suburbanIssues.outputToConsole("suburban");
    regionalIssues.outputToConsole("regional");

    const totalCount = suburbanIssues.getCount() + regionalIssues.getCount();
    const noun = totalCount === 1 ? "issue" : "issues";
    const emoji = totalCount === 0 ? "✅" : "❌";
    console.log(`\n${emoji} Finished. Found ${totalCount} ${noun}.`);

    // For CI however, we DO want an ❌ against any PR making an incompatible
    // config change.
    process.exit(totalCount === 0 ? 0 : 1);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
