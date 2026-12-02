# Mastra tools for live web search, page text as Markdown and ready data lists

Four `createTool` tools for [Mastra](https://mastra.ai) agents and workflows, on [SpecStream](https://specstream.ai/integrations/mastra?src=gh-mastra), the live web data engine. Each tool has a zod input and output schema, honors the run's abort signal and calls SpecStream with `fetch`, so the only dependencies are `@mastra/core` and `zod`.

| Tool id | What it does | Price |
|---|---|---|
| `specstream-web-search` | Live web search: title, URL, publish date and the page lines that best match | $1 per 1,000 searches |
| `specstream-read-pages` | The main text of 1 to 20 pages, PDFs or Office files as Markdown | $0.80 per 1,000 pages, a page with no text is not charged |
| `specstream-find-lists` | Ready data lists that match some words, with row counts and prices | free, no key |
| `specstream-sample-list` | The 10 newest rows of one ready list | free, no key |

Search runs on the fast tier: 937 ms median over 6,548 live calls in the 7 days to December 1, 2026.

## Run

```bash
git clone https://github.com/specstream/mastra-specstream-tools
cd mastra-specstream-tools
npm install
npm run check          # live, no key, nothing charged
```

```
API reachable: 70 drop-in APIs on 78 routes
  specstream-find-lists:    14,686 rows  /data/nursing-homes
  specstream-find-lists:    10,885 rows  /data/nursing-homes/ownership/for-profit
  specstream-find-lists:     7,504 rows  /data/nursing-homes/harm-citations
```

Get a key under Agents & API at [specstream.ai/workspace](https://specstream.ai/workspace). A new account gets $2 of credit with no card, which is 2,000 fast searches.

```bash
export SPECSTREAM_API_KEY=your_key OPENAI_API_KEY=your_openai_key
npm run agent -- "Which US states passed AI hiring laws in 2026?"
```

`MASTRA_MODEL` picks the model in Mastra's `provider/model` form; it defaults to `openai/gpt-4.1-mini`.

## In your Mastra project

Copy `src/specstream.ts` and `src/tools.ts`, then:

```ts
import { Agent } from "@mastra/core/agent";
import { specstreamTools } from "./tools.js";

export const researcher = new Agent({
  id: "researcher",
  name: "Researcher",
  instructions: "Answer from the live web and end with the URLs you used.",
  model: "openai/gpt-4.1-mini",
  tools: specstreamTools,
});
```

Register the agent in your `Mastra` instance as usual and the four tools show in Mastra Studio. Each tool also runs alone in a workflow step: `await specstreamWebSearch.execute({ query, numResults: 5 }, context)`.

A wrong or missing key raises `SpecStreamError` with the status and the API's own message, which the agent sees as a failed tool call. Type checked with `tsc` against `@mastra/core` 1.86 and zod 4.

### Already on Mastra's Tavily tools?

`createTavilySearchTool` and `createTavilyExtractTool` from `@mastra/tavily` take `apiBaseURL`. Set it to `https://api.specstream.ai/tavily` with your SpecStream key and the tools keep their ids and output. The [Mastra guide](https://specstream.ai/docs/integrations/mastra) shows both ways.

## Prices

| | Price |
|---|---|
| Free credit on sign-up | $2, which is 2,000 fast searches, no card |
| Fast search | $1 per 1,000 |
| Extract API, page text as Markdown | $0.80 per 1,000 pages |
| Ready list rows by API | 5¢ a row the first time, free after |
| [Monthly Pro Pass](https://specstream.ai/v1/billing/credit-plans/checkout?plan=starter) | $49 a month: 5,000 ready list rows a month and $49 of API credit |

## Links

* SpecStream for Mastra: [specstream.ai/integrations/mastra](https://specstream.ai/integrations/mastra)
* Search API: [specstream.ai/search-api](https://specstream.ai/search-api)
* Extract API: [specstream.ai/extract-api](https://specstream.ai/extract-api)
* Every ready data list: [specstream.ai/data/lists](https://specstream.ai/data/lists)
* Prices: [specstream.ai/pricing](https://specstream.ai/pricing)

## License

MIT
