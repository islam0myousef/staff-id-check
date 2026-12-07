export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/proxy/list") {
      const target = url.searchParams.get("url");
      if (!target) {
        return new Response(JSON.stringify({ error: "missing url param" }), {
          status: 400,
          headers: { "content-type": "application/json" }
        });
      }
      try {
        const upstream = await fetch(target, { cf: { cacheTtl: 0 } });
        const body = await upstream.text();
        return new Response(body, {
          status: upstream.status,
          headers: {
            "content-type": upstream.headers.get("content-type") || "application/json",
            "cache-control": "no-store"
          }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: "upstream fetch failed", detail: String(err) }), {
          status: 502,
          headers: { "content-type": "application/json" }
        });
      }
    }

    // everything else: serve the static app (index.html, sw.js, ...)
    return env.ASSETS.fetch(request);
  }
};
