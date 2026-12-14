// Cloudflare Worker: keeps the alerts.in.ua API token server-side.
// Add ALERTS_API_TOKEN as a Worker Secret in Cloudflare.
export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Cache-Control": "no-store"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "GET") return new Response("Method not allowed", { status: 405, headers: cors });
    if (!env.ALERTS_API_TOKEN) return new Response(JSON.stringify({ error: "Missing ALERTS_API_TOKEN secret" }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
    const upstream = await fetch("https://api.alerts.in.ua/v1/alerts/active.json?token=" + encodeURIComponent(env.ALERTS_API_TOKEN), { headers: { "Accept": "application/json" }, cf: { cacheTtl: 0 } });
    return new Response(await upstream.text(), { status: upstream.status, headers: { ...cors, "Content-Type": upstream.headers.get("Content-Type") || "application/json" } });
  }
};
