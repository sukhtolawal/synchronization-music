import { serve } from "bun";

// Simple mock music provider implementing the expected schema
// - /api/search?q=...&offset=...
// - /api/track?id=...

const headers = {
  "content-type": "application/json",
  "access-control-allow-origin": "*",
};

serve({
  port: 4005,
  fetch(req) {
    const url = new URL(req.url);
    if (req.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          ...headers,
          "access-control-allow-methods": "GET, OPTIONS",
          "access-control-allow-headers": "*",
        },
      });
    }

    if (url.pathname === "/api/search") {
      // Return empty results to avoid server-side errors
      const body = {
        data: {
          tracks: {
            limit: 25,
            offset: Number(url.searchParams.get("offset") || "0"),
            total: 0,
            items: [],
          },
        },
      };
      return new Response(JSON.stringify(body), { headers });
    }

    if (url.pathname === "/api/track") {
      // Return a playable URL to the client app's public MP3 (if needed by STREAM_MUSIC)
      // Note: streaming to R2 will still require S3 env which we haven't configured
      const body = {
        success: true,
        data: {
          url: "http://localhost:3001/trndsttr.mp3",
        },
      };
      return new Response(JSON.stringify(body), { headers });
    }

    return new Response("Not found", { status: 404, headers });
  },
});

console.log("Mock music provider listening on http://localhost:4005");


