import { checkDatabase } from "~/lib/db.server";
import { getAdminMode } from "~/lib/admin-auth.server";

export async function loader() {
  const database = await checkDatabase();
  const ok = database !== "error";
  return Response.json(
    {
      ok,
      status: ok ? "healthy" : "degraded",
      stack: "react-router-postgres-drizzle",
      database,
      admin: getAdminMode(),
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
