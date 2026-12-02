// A Mastra agent that searches the live web, reads the pages it needs and answers with their URLs.
//
//   SPECSTREAM_API_KEY=... OPENAI_API_KEY=... npm run agent -- "Which US states passed AI hiring laws in 2026?"

import { Agent } from "@mastra/core/agent";
import { specstreamTools } from "./tools.js";

export const researchAgent = new Agent({
  id: "specstream-research",
  name: "Live web researcher",
  instructions:
    "Answer from the live web. Search first, read the two or three best pages in full when the snippets are not enough, " +
    "and end with the URLs you used. For a list of companies, facilities or filings, look for a ready data list first.",
  model: process.env.MASTRA_MODEL ?? "openai/gpt-4.1-mini",
  tools: specstreamTools,
});

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const question = process.argv.slice(2).join(" ") || "What changed in the EU AI Act guidance for general purpose models this year?";
  const reply = await researchAgent.generate(question);
  console.log(reply.text);
}
