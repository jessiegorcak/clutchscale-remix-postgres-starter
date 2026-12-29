import { data } from "react-router";

import type { Route } from "./+types/home";
import { LeadsForm } from "~/components/LeadsForm";
import { createLead, isDatabaseConfigured, validateLeadInput } from "~/lib/db.server";

export function meta(_: Route.MetaArgs) {
  return [
    { title: "ClutchScale — React Router + PostgreSQL Starter" },
    { name: "description", content: "Engineered to lock in scale. React Router 7 (Remix) + PostgreSQL + Drizzle starter by ClutchScale." },
  ];
}

export async function loader() {
  return { demoMode: !isDatabaseConfigured() };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  if (String(form.get("website") || "")) return data({ success: true, error: undefined });
  const input = {
    name: String(form.get("name") || ""),
    email: String(form.get("email") || ""),
    phone: String(form.get("phone") || ""),
    company: String(form.get("company") || ""),
    projectType: String(form.get("projectType") || ""),
    budget: String(form.get("budget") || ""),
    message: String(form.get("message") || ""),
    source: "website",
  };
  const error = validateLeadInput(input);
  if (error) return data({ success: false, error }, { status: 400 });
  await createLead(input);
  return data({ success: true, error: undefined });
}

export default function Home({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <header className="flex items-center justify-between">
        <a href="/" className="flex items-center gap-3">
          <img src="/clutchscale-mark.svg" alt="ClutchScale" className="h-9 w-9" />
          <span className="font-display text-lg font-bold tracking-tight">ClutchScale</span>
        </a>
        <nav className="flex items-center gap-4 text-sm text-[#94A3A8]">
          <a href="#contact" className="hover:text-white">Contact</a>
          <a href="/admin" className="rounded-lg border border-[#162024] px-3 py-1.5 hover:border-[#14F1C9] hover:text-white">Admin</a>
        </nav>
      </header>

      <section className="mt-16 grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="mb-4 inline-flex rounded-full border border-[#14F1C9]/30 bg-[#14F1C9]/10 px-3 py-1 text-xs font-medium text-[#14F1C9]">
            React Router 7 (Remix) · PostgreSQL · Drizzle ORM
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Engineered to <span className="text-[#C8FF2E]">lock in scale.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#94A3A8]">
            A production starter with web-standard loaders and actions, progressive-enhancement forms, a typed
            Drizzle schema on PostgreSQL, an admin pipeline, and Master Brain health endpoints. Deploys to Railway or Fly.io.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              ["Loaders & Actions", "Progressive enhancement"],
              ["Drizzle + Postgres", "Typed schema & indexes"],
              ["Railway / Fly.io", "Docker-ready deploy"],
            ].map(([t, s]) => (
              <div key={t} className="rounded-xl border border-[#162024] bg-[#0B1012]/70 p-3">
                <div className="text-xs font-semibold text-white">{t}</div>
                <div className="text-[11px] text-[#94A3A8]">{s}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative overflow-hidden rounded-3xl border border-[#162024] bg-gradient-to-br from-[#0B1012] to-[#050708] p-8">
          <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#C8FF2E]/15 blur-3xl" />
          <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-[#14F1C9]/15 blur-3xl" />
          <img src="/clutchscale-lockup.svg" alt="ClutchScale" className="relative mx-auto w-64 max-w-full" />
          <dl className="relative mt-8 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-[#5E6F76]">Health</dt><dd><a className="text-[#14F1C9]" href="/api/health">/api/health</a></dd></div>
            <div><dt className="text-[#5E6F76]">Stats</dt><dd><a className="text-[#14F1C9]" href="/api/stats">/api/stats</a></dd></div>
            <div><dt className="text-[#5E6F76]">Leads API</dt><dd className="text-[#F4F7F6]">POST /api/leads</dd></div>
            <div><dt className="text-[#5E6F76]">Admin</dt><dd><a className="text-[#14F1C9]" href="/admin">/admin</a></dd></div>
          </dl>
        </div>
      </section>

      <section id="contact" className="mt-20 grid items-start gap-10 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="font-display text-2xl font-bold text-white">Capture &amp; Qualify Leads Automatically</h2>
          <p className="text-sm leading-relaxed text-[#94A3A8]">
            Every submission writes to the <code className="text-[#14F1C9]">leads</code> table in PostgreSQL and appears
            instantly in <code className="text-[#14F1C9]">/admin</code>. Works without JavaScript thanks to React Router actions.
          </p>
        </div>
        <div className="lg:col-span-3">
          <LeadsForm demoMode={loaderData.demoMode} error={actionData?.error} success={actionData?.success} />
        </div>
      </section>

      <footer className="mt-20 border-t border-[#162024] pt-6 text-xs text-[#5E6F76]">
        © {new Date().getFullYear()} ClutchScale · clutchscale.com · Built on the ClutchScale React Router + Postgres starter.
      </footer>
    </main>
  );
}
