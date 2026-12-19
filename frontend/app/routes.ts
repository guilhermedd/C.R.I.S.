import {
  type RouteConfig,
  index,
  route,
  prefix,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("admin", "routes/admin.tsx"),
  ...prefix("campaigns", [
    index("routes/campaign/list.tsx"),
    route("new", "routes/campaign/new.tsx"),
    route("join/:code", "routes/campaign/join.tsx"),
    route(":id", "routes/campaign/detail.tsx"),
    route(":id/shield", "routes/campaign/shield.tsx"),
  ]),
  ...prefix("threats", [
    index("routes/threat/list.tsx"),
    route(":id/edit", "routes/threat/edit.tsx"),
  ]),
  ...prefix("characters", [
    index("routes/character/list.tsx"),
    route(":id", "routes/character/detail.tsx"),
    route("new", "routes/character/new.tsx"),
  ])
] satisfies RouteConfig;