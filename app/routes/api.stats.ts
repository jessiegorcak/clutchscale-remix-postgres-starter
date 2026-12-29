import type { Route } from "./+types/api.stats";
import { getLeadStats, isDatabaseConfigured } from "~/lib/db.server";

export async function loader({ request }: Route.LoaderArgs) {
  const expected = process.env.MASTER_BRAIN_STATS_TOKEN;
  if (expected) {
    const auth = request.headers.get("authorization") || "";
    if (auth !== `Bearer ${expected}`) return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const stats = await getLeadStats();
  return Response.json(
    {
      ok: true,
      stack: "react-router-postgres-drizzle",
      databaseConfigured: isDatabaseConfigured(),
      leadsCount: stats.total,
      leadsLast24h: stats.last24h,
      leadsByStatus: stats.byStatus,
      timestamp: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
