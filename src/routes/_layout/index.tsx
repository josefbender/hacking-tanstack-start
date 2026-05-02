import { Button } from "@/components/ui/button";
import { seoHead } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/_layout/")({
  component: LandingPage,
  head: () =>
    seoHead({
      title: "Welcome to Tech Blog",
      description:
        "A space for developers to share their knowledge through tech blogs.",
    }),
});

function LandingPage() {
  return (
    <>
      <div className="mx-auto max-w-3xl p-6">
        <header className="py-16 text-center">
          <p className="text-primary mb-4 text-sm font-medium uppercase tracking-widest">
            A space for developers
          </p>
          <h1 className="mb-4 text-5xl font-bold tracking-tight">
            Share what you know.
          </h1>
          <p className="text-muted-foreground mx-auto max-w-lg text-lg">
            Read and write tech blogs on frameworks, languages, architecture,
            and everything in between.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Link to="/posts">
              <Button size="lg">Browse Posts</Button>
            </Link>
          </div>
        </header>
      </div>
    </>
  );
}
