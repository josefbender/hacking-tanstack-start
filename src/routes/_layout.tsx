import { createFileRoute, Outlet } from "@tanstack/react-router";
import { TopBar } from "@/components/TopBar";
import { Footer } from "@/components/Footer";

export const Route = createFileRoute("/_layout")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <TopBar />
      <main className="min-h-[60vh] p-6 mx-auto max-w-3xl pt-0">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
