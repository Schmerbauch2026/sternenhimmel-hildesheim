export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/visitors") {
      if (request.method !== "GET") {
        return new Response("Method not allowed", { status: 405 });
      }

      try {
        const day = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Europe/Berlin",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());

        const totalKey = "pageviews:total";
        const todayKey = `pageviews:daily:${day}`;

        const [totalValue, todayValue] = await Promise.all([
          env.VISITOR_COUNTS.get(totalKey),
          env.VISITOR_COUNTS.get(todayKey),
        ]);

        const total = Number.parseInt(totalValue ?? "0", 10) + 1;
        const today = Number.parseInt(todayValue ?? "0", 10) + 1;

        await Promise.all([
          env.VISITOR_COUNTS.put(totalKey, String(total)),
          env.VISITOR_COUNTS.put(todayKey, String(today)),
        ]);

        return Response.json(
          { total, today },
          { headers: { "Cache-Control": "no-store" } },
        );
      } catch {
        return Response.json(
          { error: "Besucherzähler momentan nicht verfügbar" },
          { status: 503, headers: { "Cache-Control": "no-store" } },
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
