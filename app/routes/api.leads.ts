import type { Route } from "./+types/api.leads";
import { createLead, listLeads, validateLeadInput, type LeadInput } from "~/lib/db.server";
import { isAdminAuthenticated } from "~/lib/admin-auth.server";

/** POST /api/leads — public lead capture (JSON or form encoded). GET /api/leads — admin only. */
export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405 });
  let body: LeadInput;
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    body = (await request.json().catch(() => ({}))) as LeadInput;
  } else {
    const form = await request.formData();
    body = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)])) as unknown as LeadInput;
  }
  // Honeypot: bots fill the hidden "website" field.
  if ((body as unknown as Record<string, unknown>).website) return Response.json({ ok: true }, { status: 202 });
  const error = validateLeadInput({ ...body, name: String(body.name ?? ""), email: String(body.email ?? ""), message: String(body.message ?? "") });
  if (error) return Response.json({ ok: false, error }, { status: 400 });
  const lead = await createLead({ ...body, source: body.source || "api" });
  return Response.json({ ok: true, id: lead.id, status: lead.status }, { status: 201 });
}

export async function loader({ request }: Route.LoaderArgs) {
  if (!(await isAdminAuthenticated(request))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const leads = await listLeads("all");
  return Response.json({ ok: true, leads }, { headers: { "Cache-Control": "no-store" } });
}
