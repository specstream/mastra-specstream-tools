// Live calls that need no key and cost nothing: the API answers, the free tools run, and your key is set or not.
//
//   npm run check

import { RequestContext } from "@mastra/core/request-context";
import { dialects } from "./specstream.js";
import { specstreamFindLists, specstreamSampleList } from "./tools.js";

const all = await dialects();
console.log(`API reachable: ${new Set(all.map((d) => d.name)).size} drop-in APIs on ${all.length} routes`);

const context = { requestContext: new RequestContext() };
const found = await specstreamFindLists.execute!({ query: "nursing homes", limit: 3 }, context);
if (found && "lists" in found) {
  for (const l of found.lists) console.log(`  specstream-find-lists: ${l.rows.toLocaleString("en-US").padStart(9)} rows  ${l.page}`);
}

if (process.argv.includes("--sample")) {
  const sample = await specstreamSampleList.execute!({ page: "/data/hospitals" }, context);
  if (sample && "rows" in sample) {
    console.log(`  specstream-sample-list: ${sample.rows.length} rows of /data/hospitals, first: ${String(sample.rows[0]?.["Name"] ?? "")}`);
  }
}

if (!process.env.SPECSTREAM_API_KEY) {
  console.log("SPECSTREAM_API_KEY is not set: specstream-web-search and specstream-read-pages need it (Agents & API at https://specstream.ai/workspace)");
}
