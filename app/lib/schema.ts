import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const LEAD_STATUSES = ["new", "contacted", "qualified", "won", "archived"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const leads = pgTable(
  "leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    company: text("company"),
    projectType: text("project_type").notNull().default("General Inquiry"),
    budget: text("budget"),
    message: text("message").notNull(),
    status: text("status").$type<LeadStatus>().notNull().default("new"),
    notes: text("notes").notNull().default(""),
    source: text("source").notNull().default("website"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("leads_status_idx").on(t.status), index("leads_created_at_idx").on(t.createdAt), index("leads_email_idx").on(t.email)],
);

export type Lead = typeof leads.$inferSelect;
