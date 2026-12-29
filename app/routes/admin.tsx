import { Form, data, redirect } from "react-router";

import type { Route } from "./+types/admin";
import { getAdminMode, requireAdmin } from "~/lib/admin-auth.server";
import { LEAD_STATUSES, type LeadStatus } from "~/lib/schema";
import {
  deleteLead,
  getLeadStats,
  isDatabaseConfigured,
  listLeads,
  updateLeadStatus,
} from "~/lib/db.server";

export function meta(_: Route.MetaArgs) {
  return [{ title: "Admin · Leads Pipeline | ClutchScale" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireAdmin(request);
  const url = new URL(request.url);
  const filter = (url.searchParams.get("status") || "all") as LeadStatus | "all";
  const [leads, stats] = await Promise.all([listLeads(filter), getLeadStats()]);
  return {
    leads: leads.map((l) => ({ ...l, createdAt: l.createdAt.toISOString(), updatedAt: l.updatedAt.toISOString() })),
    stats,
    filter,
    demoMode: !isDatabaseConfigured(),
    adminMode: getAdminMode(),
  };
}

export async function action({ request }: Route.ActionArgs) {
  await requireAdmin(request);
  const form = await request.formData();
  const intent = String(form.get("intent") || "");
  const id = String(form.get("id") || "");
  if (!id) return data({ error: "Missing lead id" }, { status: 400 });
  if (intent === "delete") {
    await deleteLead(id);
  } else if (intent === "status") {
    const status = String(form.get("status") || "") as LeadStatus;
    if (!LEAD_STATUSES.includes(status)) return data({ error: "Invalid status" }, { status: 400 });
    await updateLeadStatus(id, status);
  }
  return redirect(request.headers.get("referer") || "/admin");
}

const badge: Record<LeadStatus, string> = {
  new: "bg-[#14F1C9]/15 text-[#14F1C9]",
  contacted: "bg-sky-500/15 text-sky-300",
  qualified: "bg-[#C8FF2E]/15 text-[#C8FF2E]",
  won: "bg-[#10B981]/20 text-emerald-300",
  archived: "bg-slate-500/20 text-slate-300",
};

export default function Admin({ loaderData }: Route.ComponentProps) {
  const { leads, stats, filter, demoMode, adminMode } = loaderData;
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img src="/clutchscale-mark.svg" alt="ClutchScale" className="h-9 w-9" />
          <div>
            <h1 className="font-display text-xl font-bold">Leads Pipeline</h1>
            <p className="text-xs text-[#94A3A8]">ClutchScale Admin · React Router + PostgreSQL</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <a href="/" className="text-[#94A3A8] hover:text-white">← Site</a>
          {adminMode === "password" && (
            <Form method="post" action="/admin/logout">
              <button className="rounded-lg border border-[#162024] px-3 py-1.5 hover:border-[#14F1C9]">Sign out</button>
            </Form>
          )}
        </div>
      </header>

      {(demoMode || adminMode === "demo-open") && (
        <div className="mt-6 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
          {demoMode && "DATABASE_URL is not set — leads are stored in memory and reset on restart. "}
          {adminMode === "demo-open" && "ADMIN_PASSWORD is not set — /admin is open in development only and locked in production."}
        </div>
      )}

      <section className="mt-6 grid gap-4 sm:grid-cols-4">
        {[
          ["Total leads", stats.total],
          ["Last 24h", stats.last24h],
          ["Qualified", stats.byStatus.qualified],
          ["Won", stats.byStatus.won],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl border border-[#162024] bg-[#0B1012]/80 p-4">
            <div className="text-xs uppercase tracking-wide text-[#5E6F76]">{label}</div>
            <div className="mt-1 font-display text-3xl font-bold text-white">{value}</div>
          </div>
        ))}
      </section>

      <div className="mt-8 flex flex-wrap gap-2 text-sm">
        {(["all", ...LEAD_STATUSES] as const).map((s) => (
          <a
            key={s}
            href={s === "all" ? "/admin" : `/admin?status=${s}`}
            className={`rounded-full border px-3 py-1 capitalize ${filter === s ? "border-[#C8FF2E] text-[#C8FF2E]" : "border-[#162024] text-[#94A3A8] hover:text-white"}`}
          >
            {s}
          </a>
        ))}
      </div>

      <section className="mt-4 overflow-x-auto rounded-2xl border border-[#162024] bg-[#0B1012]/80">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-[#162024] text-xs uppercase tracking-wide text-[#5E6F76]">
            <tr>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Project</th>
              <th className="px-4 py-3">Message</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-[#5E6F76]">No leads yet. Submit the form on the home page.</td>
              </tr>
            )}
            {leads.map((lead) => (
              <tr key={lead.id} className="border-b border-[#162024]/70 align-top">
                <td className="px-4 py-3">
                  <div className="font-medium text-white">{lead.name}</div>
                  <a href={`mailto:${lead.email}`} className="text-xs text-[#14F1C9]">{lead.email}</a>
                  {lead.company && <div className="text-xs text-[#94A3A8]">{lead.company}</div>}
                  {lead.phone && <div className="text-xs text-[#94A3A8]">{lead.phone}</div>}
                </td>
                <td className="px-4 py-3 text-[#cbd5d8]">
                  <div>{lead.projectType}</div>
                  <div className="text-xs text-[#94A3A8]">{lead.budget}</div>
                </td>
                <td className="max-w-xs px-4 py-3 text-[#cbd5d8]">{lead.message}</td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-[#94A3A8]">{new Date(lead.createdAt).toLocaleString("en-CA")}</td>
                <td className="px-4 py-3">
                  <Form method="post" className="flex items-center gap-2">
                    <input type="hidden" name="intent" value="status" />
                    <input type="hidden" name="id" value={lead.id} />
                    <span className={`rounded-full px-2 py-0.5 text-xs capitalize ${badge[lead.status]}`}>{lead.status}</span>
                    <select name="status" defaultValue={lead.status} className="rounded-md border border-[#162024] bg-[#050708] px-2 py-1 text-xs">
                      {LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button className="rounded-md border border-[#162024] px-2 py-1 text-xs hover:border-[#14F1C9]">Save</button>
                  </Form>
                </td>
                <td className="px-4 py-3">
                  <Form method="post" onSubmit={(e) => { if (!confirm("Delete this lead?")) e.preventDefault(); }}>
                    <input type="hidden" name="intent" value="delete" />
                    <input type="hidden" name="id" value={lead.id} />
                    <button className="text-xs text-rose-300 hover:underline">Delete</button>
                  </Form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
