import { desc, eq, sql } from "drizzle-orm";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { LEAD_STATUSES, leads, type Lead, type LeadStatus } from "./schema";

export type { Lead, LeadStatus };
export { LEAD_STATUSES };

export interface LeadInput {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  projectType?: string;
  budget?: string;
  message: string;
  source?: string;
}

type Db = PostgresJsDatabase<Record<string, never>>;

declare global {
  // Re-used across dev HMR reloads and requests.
  var __csPgClient: ReturnType<typeof postgres> | undefined;
  var __csDbReady: Promise<void> | undefined;
  var __csDemoLeads: Lead[] | undefined;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && /^postgres(ql)?:\/\//.test(process.env.DATABASE_URL));
}

function getDb(): Db {
  if (!globalThis.__csPgClient) {
    globalThis.__csPgClient = postgres(process.env.DATABASE_URL!, {
      max: Number(process.env.PG_POOL_MAX || 10),
      idle_timeout: 20,
      prepare: false,
    });
  }
  return drizzle(globalThis.__csPgClient);
}

/** Creates the leads table on first use so a fresh Railway/Fly Postgres works with zero manual steps. */
async function ensureSchema(): Promise<void> {
  if (!globalThis.__csDbReady) {
    const db = getDb();
    globalThis.__csDbReady = (async () => {
      await db.execute(sql`CREATE EXTENSION IF NOT EXISTS pgcrypto`).catch(() => undefined);
      await db.execute(sql`
        CREATE TABLE IF NOT EXISTS leads (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          name text NOT NULL,
          email text NOT NULL,
          phone text,
          company text,
          project_type text NOT NULL DEFAULT 'General Inquiry',
          budget text,
          message text NOT NULL,
          status text NOT NULL DEFAULT 'new',
          notes text NOT NULL DEFAULT '',
          source text NOT NULL DEFAULT 'website',
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        )
      `);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status)`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at)`);
      await db.execute(sql`CREATE INDEX IF NOT EXISTS leads_email_idx ON leads (email)`);
    })().catch((err) => {
      globalThis.__csDbReady = undefined;
      throw err;
    });
  }
  return globalThis.__csDbReady;
}

function demoStore(): Lead[] {
  if (!globalThis.__csDemoLeads) globalThis.__csDemoLeads = [];
  return globalThis.__csDemoLeads;
}

export function validateLeadInput(input: LeadInput): string | null {
  if (!input.name || input.name.trim().length < 2) return "Please enter your full name.";
  if (!input.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) return "Please enter a valid email address.";
  if (!input.message || input.message.trim().length < 5) return "Please tell us a little about your project.";
  if (input.name.length > 200 || input.email.length > 320 || input.message.length > 5000) return "One of the fields is too long.";
  return null;
}

export async function createLead(input: LeadInput): Promise<Lead> {
  const values = {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    phone: input.phone?.trim() || null,
    company: input.company?.trim() || null,
    projectType: input.projectType?.trim() || "General Inquiry",
    budget: input.budget?.trim() || null,
    message: input.message.trim(),
    source: input.source?.trim() || "website",
  };
  if (!isDatabaseConfigured()) {
    const now = new Date();
    const lead: Lead = { id: crypto.randomUUID(), ...values, status: "new", notes: "", createdAt: now, updatedAt: now };
    demoStore().unshift(lead);
    return lead;
  }
  await ensureSchema();
  const [row] = await getDb().insert(leads).values(values).returning();
  return row;
}

export async function listLeads(status?: LeadStatus | "all"): Promise<Lead[]> {
  if (!isDatabaseConfigured()) {
    const all = [...demoStore()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return status && status !== "all" ? all.filter((l) => l.status === status) : all;
  }
  await ensureSchema();
  const db = getDb();
  if (status && status !== "all") {
    return db.select().from(leads).where(eq(leads.status, status)).orderBy(desc(leads.createdAt));
  }
  return db.select().from(leads).orderBy(desc(leads.createdAt));
}

export async function updateLeadStatus(id: string, status: LeadStatus, notes?: string): Promise<void> {
  if (!LEAD_STATUSES.includes(status)) throw new Error("Invalid status");
  if (!isDatabaseConfigured()) {
    const lead = demoStore().find((l) => l.id === id);
    if (lead) {
      lead.status = status;
      if (notes !== undefined) lead.notes = notes;
      lead.updatedAt = new Date();
    }
    return;
  }
  await ensureSchema();
  await getDb()
    .update(leads)
    .set({ status, ...(notes !== undefined ? { notes } : {}), updatedAt: new Date() })
    .where(eq(leads.id, id));
}

export async function deleteLead(id: string): Promise<void> {
  if (!isDatabaseConfigured()) {
    globalThis.__csDemoLeads = demoStore().filter((l) => l.id !== id);
    return;
  }
  await ensureSchema();
  await getDb().delete(leads).where(eq(leads.id, id));
}

export async function getLeadStats() {
  const all = await listLeads("all");
  const byStatus = Object.fromEntries(LEAD_STATUSES.map((s) => [s, 0])) as Record<LeadStatus, number>;
  for (const lead of all) byStatus[lead.status] = (byStatus[lead.status] ?? 0) + 1;
  const dayAgo = Date.now() - 24 * 60 * 60 * 1000;
  return {
    total: all.length,
    last24h: all.filter((l) => l.createdAt.getTime() >= dayAgo).length,
    byStatus,
  };
}

export async function checkDatabase(): Promise<"ready" | "unconfigured" | "error"> {
  if (!isDatabaseConfigured()) return "unconfigured";
  try {
    await ensureSchema();
    await getDb().execute(sql`select 1`);
    return "ready";
  } catch {
    return "error";
  }
}
