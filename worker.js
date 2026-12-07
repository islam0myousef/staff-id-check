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
        const upstream = await fetch(target, {
          cf: { cacheTtl: 0 },
          headers: {
            "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36",
            "accept": "application/json,*/*"
          }
        });
        const body = await upstream.text();
        if (!upstream.ok) {
          return new Response(JSON.stringify({
            error: "upstream_not_ok",
            status: upstream.status,
            statusText: upstream.statusText,
            bodyPreview: body.slice(0, 300)
          }), { status: 502, headers: { "content-type": "application/json" } });
        }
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
