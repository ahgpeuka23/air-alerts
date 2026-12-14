
const API_URL = "https://api.alerts.in.ua/v1/alerts/active.json";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...CORS_HEADERS,
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}

function normalizeAlerts(apiAlerts) {
  const activeRegions = new Set();

  for (const alert of apiAlerts) {
    if (!alert || typeof alert !== "object") {
      continue;
    }

    // Нас интересуют только воздушные тревоги.
    if (alert.alert_type !== "air_raid") {
      continue;
    }

    let region = "";

    if (
      alert.location_type === "oblast" ||
      alert.location_title === "м. Київ"
    ) {
      region = alert.location_title;
    } else {
      // Районные и общинные тревоги относим к области.
      region = alert.location_oblast;
    }

    if (typeof region === "string" && region.trim()) {
      activeRegions.add(region.trim());
    }
  }

  return Array.from(activeRegions).map(region => ({
    location_title: region,
    alert_type: "air_raid"
  }));
}

export default {
  async fetch(request, env) {
    // Обработка CORS.
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: CORS_HEADERS
      });
    }

    if (request.method !== "GET") {
      return json({
        error: "Method not allowed"
      }, 405);
    }

    // Проверяем наличие секрета.
    if (!env.ALERTS_API_TOKEN) {
      return json({
        error: "Missing ALERTS_API_TOKEN secret"
      }, 500);
    }

    try {
      const response = await fetch(API_URL, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${env.ALERTS_API_TOKEN}`,
          "Accept": "application/json"
        },
        cf: {
          cacheTtl: 0,
          cacheEverything: false
        }
      });

      if (!response.ok) {
        return json({
          error: "alerts.in.ua API request failed",
          upstream_status: response.status
        }, 502);
      }

      const data = await response.json();

      // Проверяем структуру ответа.
      if (!data || !Array.isArray(data.alerts)) {
        return json({
          error: "Invalid response from alerts.in.ua"
        }, 502);
      }

      const alerts = normalizeAlerts(data.alerts);

      return json({
        alerts,
        source: "alerts.in.ua",
        updated_at: new Date().toISOString(),
        count: alerts.length
      });

    } catch (error) {
      return json({
        error: "Could not connect to alerts.in.ua",
        details: String(error)
      }, 502);
    }
  }
};
