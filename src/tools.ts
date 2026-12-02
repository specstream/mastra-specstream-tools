// Mastra tools on SpecStream: live web search, page text as Markdown and ready data lists.
//
//   import { specstreamTools } from "./tools.js";
//   new Agent({ ..., tools: specstreamTools });

import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { extract, findLists, sampleList, webSearch } from "./specstream.js";

export const specstreamWebSearch = createTool({
  id: "specstream-web-search",
  description:
    "Search the live web. Returns each result's title, URL, publish date and the page lines that best match the query. Use it for anything current or anything you are not sure of.",
  inputSchema: z.object({
    query: z.string().min(1).max(2000).describe("The question or search words, in any language. site:, -word and \"phrases\" work."),
    numResults: z.number().int().min(1).max(10).default(10),
  }),
  outputSchema: z.object({
    results: z.array(z.object({ title: z.string(), url: z.string(), published: z.string().nullish(), snippet: z.string().optional() })),
  }),
  execute: async ({ query, numResults }, { abortSignal }) => ({ results: await webSearch(query, numResults, abortSignal) }),
});

export const specstreamReadPages = createTool({
  id: "specstream-read-pages",
  description:
    "Read 1 to 20 web pages, PDFs or Office files and return their main text as Markdown, with title and date. Use it on URLs from a search when the snippet is not enough.",
  inputSchema: z.object({
    urls: z.array(z.string().url()).min(1).max(20),
    maxChars: z.number().int().min(500).max(100_000).default(20_000).describe("Cut each page's text at this many characters"),
  }),
  outputSchema: z.object({
    pages: z.array(z.object({ url: z.string(), status: z.string(), title: z.string().optional(), published: z.string().nullish(), text: z.string() })),
  }),
  execute: async ({ urls, maxChars }, { abortSignal }) => ({ pages: await extract(urls, maxChars, abortSignal) }),
});

export const specstreamFindLists = createTool({
  id: "specstream-find-lists",
  description:
    "Find ready data lists (companies, facilities, filings, notices) by words, such as \"nursing homes texas\" or \"trucking carriers hazmat\". Returns each list's path, title, row count and price. Free.",
  inputSchema: z.object({ query: z.string().min(1), limit: z.number().int().min(1).max(25).default(10) }),
  outputSchema: z.object({ lists: z.array(z.object({ page: z.string(), title: z.string(), rows: z.number(), price_usd: z.number() })) }),
  execute: async ({ query, limit }, { abortSignal }) => ({ lists: await findLists(query, limit, abortSignal) }),
});

export const specstreamSampleList = createTool({
  id: "specstream-sample-list",
  description: "The 10 newest rows of one ready data list, by the path specstream-find-lists returned (such as /data/hospitals). Free.",
  inputSchema: z.object({ page: z.string().startsWith("/data/") }),
  outputSchema: z.object({ rows: z.array(z.record(z.string(), z.unknown())) }),
  execute: async ({ page }, { abortSignal }) => ({ rows: await sampleList(page, abortSignal) }),
});

export const specstreamTools = {
  specstreamWebSearch,
  specstreamReadPages,
  specstreamFindLists,
  specstreamSampleList,
};
