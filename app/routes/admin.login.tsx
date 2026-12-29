import { Form, data, redirect } from "react-router";

import type { Route } from "./+types/admin.login";
import { getAdminMode, isAdminAuthenticated, loginAdmin } from "~/lib/admin-auth.server";

export function meta(_: Route.MetaArgs) {
  return [{ title: "Admin Sign In | ClutchScale" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  if (await isAdminAuthenticated(request)) throw redirect("/admin");
  return { mode: getAdminMode() };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const headers = await loginAdmin(String(form.get("password") || ""));
  if (!headers) return data({ error: "Incorrect password." }, { status: 401 });
  return redirect("/admin", { headers });
}

export default function AdminLogin({ loaderData, actionData }: Route.ComponentProps) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5">
      <div className="rounded-2xl border border-[#162024] bg-[#0B1012]/80 p-6">
        <img src="/clutchscale-mark.svg" alt="ClutchScale" className="mb-4 h-10 w-10" />
        <h1 className="font-display text-xl font-bold">Admin Sign In</h1>
        {loaderData.mode === "locked" ? (
          <p className="mt-3 text-sm text-amber-200">
            The admin is locked because <code>ADMIN_PASSWORD</code> is not configured. Set it in your Railway or Fly environment.
          </p>
        ) : (
          <Form method="post" className="mt-4 space-y-3">
            <input
              type="password"
              name="password"
              required
              placeholder="Admin password"
              className="w-full rounded-lg border border-[#162024] bg-[#050708] px-3 py-2 outline-none focus:border-[#14F1C9]"
            />
            {actionData?.error && <p className="text-sm text-rose-300">{actionData.error}</p>}
            <button className="w-full rounded-xl bg-[#C8FF2E] px-4 py-2 text-sm font-semibold text-[#070B0D]">Sign in</button>
          </Form>
        )}
      </div>
    </main>
  );
}
