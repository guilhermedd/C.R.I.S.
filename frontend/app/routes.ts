import {
  type RouteConfig,
  index,
  route,
  prefix,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("campaigns", "routes/campaigns.tsx"),
  route("threats", "routes/threats.tsx"),
  route("admin", "routes/admin.tsx"),
  ...prefix("characters", [
    index("routes/character/list.tsx"),
    route(":id", "routes/character/detail.tsx"),
    route("new", "routes/character/new.tsx"),
  ])
] satisfies RouteConfig;