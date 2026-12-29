import { Form, useNavigation } from "react-router";

export interface LeadsFormProps {
  demoMode: boolean;
  error?: string;
  success?: boolean;
}

const inputCls =
  "mt-1 w-full rounded-lg border border-[#162024] bg-[#050708] px-3 py-2 text-[#F4F7F6] outline-none transition focus:border-[#14F1C9]";

export function LeadsForm({ demoMode, error, success }: LeadsFormProps) {
  const nav = useNavigation();
  const submitting = nav.state === "submitting";
  return (
    <Form method="post" className="space-y-4 rounded-2xl border border-[#162024] bg-[#0B1012]/80 p-6 backdrop-blur">
      <div>
        <h3 className="text-lg font-semibold text-white">Start Your Project</h3>
        <p className="text-sm text-[#94A3A8]">
          Captured straight into PostgreSQL via Drizzle{" "}
          {demoMode && <span className="text-amber-300">(in-memory demo mode — set DATABASE_URL)</span>}
        </p>
      </div>

      {success && (
        <div className="rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 px-4 py-3 text-sm text-emerald-200">
          Inquiry received! Open the <a className="underline" href="/admin">Admin Dashboard</a> to manage it.
        </div>
      )}
      {error && <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}

      {/* Honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-[#cbd5d8]">Full Name *</span>
          <input required name="name" placeholder="Alex Rivera" className={inputCls} />
        </label>
        <label className="block text-sm">
          <span className="text-[#cbd5d8]">Work Email *</span>
          <input required type="email" name="email" placeholder="alex@company.com" className={inputCls} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-[#cbd5d8]">Company</span>
          <input name="company" placeholder="Apex Group" className={inputCls} />
        </label>
        <label className="block text-sm">
          <span className="text-[#cbd5d8]">Phone</span>
          <input name="phone" placeholder="+1 (604) 555-0199" className={inputCls} />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="text-[#cbd5d8]">Project Type</span>
          <select name="projectType" defaultValue="Full-Stack SaaS App" className={inputCls}>
            <option>Signature 3D Website</option>
            <option>Full-Stack SaaS App</option>
            <option>Client Portal &amp; Dashboard</option>
            <option>Marketplace</option>
            <option>AI + HighLevel Automation</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-[#cbd5d8]">Target Budget</span>
          <select name="budget" defaultValue="$15k - $30k" className={inputCls}>
            <option>$5k - $15k</option>
            <option>$15k - $30k</option>
            <option>$30k - $75k</option>
            <option>$75k+</option>
          </select>
        </label>
      </div>
      <label className="block text-sm">
        <span className="text-[#cbd5d8]">Project Goals *</span>
        <textarea required rows={3} name="message" placeholder="Tell us about your launch timeline, integrations, and goals..." className={inputCls} />
      </label>
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8FF2E] px-4 py-2.5 text-sm font-semibold text-[#070B0D] transition hover:bg-[#d6ff5c] disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Inquiry →"}
      </button>
    </Form>
  );
}
