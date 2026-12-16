import {
  type RouteConfig,
  index,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("characters", "routes/characters.tsx"),
  route("campaigns", "routes/campaigns.tsx"),
  route("threats", "routes/threats.tsx"),
  route("characters/:id", "routes/character.tsx"),
] satisfies RouteConfig;