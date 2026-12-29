import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("admin", "routes/admin.tsx"),
  route("admin/login", "routes/admin.login.tsx"),
  route("admin/logout", "routes/admin.logout.tsx"),
  route("api/health", "routes/api.health.ts"),
  route("api/stats", "routes/api.stats.ts"),
  route("api/leads", "routes/api.leads.ts"),
] satisfies RouteConfig;
