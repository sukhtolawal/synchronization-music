import { corsHeaders, errorResponse } from "../utils/responses";

// Very small allowlist for safety. Extend if needed.
const ALLOWLIST_HOSTS = [
  /(^|\.)jiosaavn\.com$/i,
  /(^|\.)saavncdn\.com$/i,
  /(^|\.)cdn\.saavn\.com$/i,
  /(^|\.)akamaized\.net$/i,
  /(^|\.)audio\.cdn\.[^/]+$/i,
];

function isAllowedUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return ALLOWLIST_HOSTS.some((re) => re.test(host));
  } catch {
    return false;
  }
}

function pickHeaders(src: Response): Headers {
  const out = new Headers(corsHeaders);
  const forward = [
    "content-type",
    "content-length",
    "accept-ranges",
    "content-range",
    "cache-control",
    "expires",
    "last-modified",
  ];
  for (const key of forward) {
    const val = src.headers.get(key);
    if (val) out.set(key, val);
  }
  return out;
}

export async function handleProxyAudio(req: Request): Promise<Response> {
  try {
    const url = new URL(req.url);
    const src = url.searchParams.get("src");
    if (!src) return errorResponse("Missing src", 400);

    if (!isAllowedUrl(src)) return errorResponse("Source not allowed", 403);

    const upstream = await fetch(src, {
      // @ts-expect-error Bun's fetch supports standard RequestInit
      redirect: "follow",
      headers: {
        Range: req.headers.get("range") || "",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        Accept: "audio/*,application/octet-stream;q=0.9,*/*;q=0.8",
        Referer: "https://www.jiosaavn.com/",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });

    if (!upstream.ok && upstream.status !== 206) {
      return errorResponse(`Upstream error: ${upstream.status}`, upstream.status);
    }

    const headers = pickHeaders(upstream);
    const status = upstream.status === 206 ? 206 : 200;

    return new Response(upstream.body, {
      status,
      headers,
    });
  } catch (e) {
    return errorResponse("Proxy failure", 500);
  }
}
