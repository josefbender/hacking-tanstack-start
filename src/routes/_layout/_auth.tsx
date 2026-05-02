import { LoginOrSignUp } from "@/components/LoginOrSignUp";
import {
  createFileRoute,
  Outlet,
} from "@tanstack/react-router";

export const Route = createFileRoute("/_layout/_auth")({
  component: RouteComponent,
});

function RouteComponent() {
  const { user } = Route.useRouteContext();
  if (!user) {
    return <LoginOrSignUp />;
  }
  return <Outlet />;
}
