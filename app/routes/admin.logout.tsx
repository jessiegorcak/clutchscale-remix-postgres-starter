import { redirect } from "react-router";
import { logoutAdmin } from "~/lib/admin-auth.server";

export async function action() {
  return redirect("/admin/login", { headers: await logoutAdmin() });
}

export async function loader() {
  return redirect("/admin");
}
