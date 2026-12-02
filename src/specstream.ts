// SpecStream, the live web data engine, over fetch. No dependencies, Node 20+.
//
//   webSearch(q)          GET  /v1/web-search, fast tier: $1 per 1,000 searches
//   extract(urls)         POST /v1/extract: page text as Markdown, $0.80 per 1,000 pages
//   findLists(q)          no key: ready data lists that match, with row counts
//   sampleList(page)      no key: the 10 newest rows of one list
//
// Keyed calls read SPECSTREAM_API_KEY (Agents & API at https://specstream.ai/workspace).

export const API = "https://api.specstream.ai";

export class SpecStreamError extends Error {
  constructor(public status: number, public body: string) {
    super(`HTTP ${status}: ${body.slice(0, 300)}`);
  }
}

function key(): string {
  const k = process.env.SPECSTREAM_API_KEY;
  if (!k) throw new SpecStreamError(401, "Set SPECSTREAM_API_KEY. Create a key under Agents & API at https://specstream.ai/workspace");
  return k;
}

async function call<T>(path: string, init: { params?: Record<string, string | number>; body?: unknown; keyed?: boolean; signal?: AbortSignal } = {}): Promise<T> {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries(init.params ?? {})) url.searchParams.set(k, String(v));
  const headers: Record<string, string> = { Accept: "application/json", "User-Agent": "mastra-specstream-tools/1.0" };
  if (init.keyed) headers.Authorization = `Bearer ${key()}`;
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  const reply = await fetch(url, {
    method: init.body === undefined ? "GET" : "POST",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    signal: init.signal ?? AbortSignal.timeout(90_000),
  });
  const text = await reply.text();
  if (!reply.ok) throw new SpecStreamError(reply.status, text);
  return JSON.parse(text) as T;
}

export interface Source { title: string; url: string; published?: string | null; snippet?: string }
type Raw<T> = { [K in keyof T]?: T[K] | null };
export interface Page { url: string; status: string; title?: string | null; published?: string | null; text: string }
export interface ReadyList { page: string; title: string; rows: number; price_usd: number }
export interface Dialect { id: string; name: string; kind: string; replaces: string | null }

export async function webSearch(q: string, num = 10, signal?: AbortSignal): Promise<Source[]> {
  const reply = await call<{ data: { sources?: Raw<Source>[] | null } }>("/v1/web-search", {
    params: { q, num, speed: "fast", compact: "true" }, keyed: true, signal,
  });
  return (reply.data.sources ?? []).map((s) => ({
    title: s.title ?? "", url: s.url ?? "", published: s.published ?? null, snippet: s.snippet ?? "",
  }));
}

export async function extract(urls: string[], maxChars = 20_000, signal?: AbortSignal): Promise<Page[]> {
  const reply = await call<{ data: { results?: Raw<Page>[] | null } }>("/v1/extract", {
    body: { urls: urls.slice(0, 20), format: "markdown" }, keyed: true, signal,
  });
  return (reply.data.results ?? []).map((p) => ({
    url: p.url ?? "", status: p.status ?? "", title: p.title ?? null, published: p.published ?? null,
    text: (p.text ?? "").slice(0, maxChars),
  }));
}

export async function findLists(q: string, limit = 10, signal?: AbortSignal): Promise<ReadyList[]> {
  const reply = await call<{ lists?: Raw<ReadyList>[] | null }>("/v1/data/lists/search", { params: { q, limit }, signal });
  return (reply.lists ?? []).map((l) => ({ page: l.page ?? "", title: l.title ?? "", rows: l.rows ?? 0, price_usd: l.price_usd ?? 0 }));
}

export async function sampleList(page: string, signal?: AbortSignal): Promise<Record<string, unknown>[]> {
  const reply = await call<{ columns?: string[]; rows?: (Record<string, unknown> | unknown[])[] }>("/v1/data/lists/sample", { params: { page }, signal });
  const columns = reply.columns ?? [];
  return (reply.rows ?? []).map((row) => {
    const obj = Array.isArray(row) ? Object.fromEntries(columns.map((c, i) => [c, row[i]])) : row;
    return Object.fromEntries(Object.entries(obj).filter(([k]) => !k.startsWith("_")));
  });
}

export async function dialects(signal?: AbortSignal): Promise<Dialect[]> {
  const reply = await call<{ data: { dialects: Dialect[] } }>("/v1/search-dialects", { signal });
  return reply.data.dialects;
}
