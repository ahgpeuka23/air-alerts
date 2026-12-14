
// Временный источник тревог: Tryvoha.online.
// Когда получим личный токен alerts.in.ua, заменим этот адаптер.

const SOURCE_URL = "https://tryvoha.online/api/v1/alerts";

const REGION_NAMES = {
  vinnytska: "Вінницька область",
  volynska: "Волинська область",
  dnipropetrovska: "Дніпропетровська область",
  donetska: "Донецька область",
  zhytomyrska: "Житомирська область",
  zakarpatska: "Закарпатська область",
  zaporizka: "Запорізька область",
  "ivano-frankivska": "Івано-Франківська область",
  kyivska: "Київська область",
  kirovogradska: "Кіровоградська область",
  kirovohradska: "Кіровоградська область",
  luhanska: "Луганська область",
  lvivska: "Львівська область",
  mykolaivska: "Миколаївська область",
  odeska: "Одеська область",
  poltavska: "Полтавська область",
  rivnenska: "Рівненська область",
  sumska: "Сумська область",
  ternopilska: "Тернопільська область",
  kharkivska: "Харківська область",
  khersonska: "Херсонська область",
  khmelnytska: "Хмельницька область",
  cherkaska: "Черкаська область",
  chernivetska: "Чернівецька область",
  chernihivska: "Чернігівська область",
  kyiv: "м. Київ"
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json; charset=utf-8"
    }
  });
}

export default {
  async fetch(request) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (request.method !== "GET") {
      return json({ error: "Method not allowed" }, 405);
    }

    try {
      const response = await fetch(SOURCE_URL, {
        headers: { Accept: "application/json" },
        cf: { cacheTtl: 0 }
      });

      if (!response.ok) {
        return json({
          error: "Temporary alert source error",
          upstream_status: response.status
        }, 502);
      }

      const data = await response.json();

      if (!data || !Array.isArray(data.alerts)) {
        return json({
          error: "Unexpected response from alert source"
        }, 502);
      }

      // Не объявляем отбой, если данные устарели.
      if (data.stale === true || !data.source_updated_at) {
        return json({
          error: "Alert data is stale or freshness cannot be confirmed",
          stale: true,
          source_updated_at: data.source_updated_at || null
        }, 503);
      }

      const activeRegions = new Set();

      for (const alert of data.alerts) {
        // Районная тревога отображается на уровне области.
        const slug = alert.type === "district"
          ? alert.oblast_slug
          : alert.slug;

        const title = REGION_NAMES[slug];

        if (title) {
          activeRegions.add(title);
        }
      }

      const alerts = [...activeRegions].map(location_title => ({
        location_title,
        alert_type: "air_raid"
      }));

      return json({
        alerts,
        stale: false,
        source_updated_at: data.source_updated_at,
        updated_at: data.updated_at,
        source: "tryvoha.online"
      });

    } catch (error) {
      return json({
        error: "Could not fetch alert data",
        details: String(error)
      }, 502);
    }
  }
};
