import { Button } from "@/components/ui/button";
import type { ErrorRouteComponent } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";

export const DefaultErrorComponent: ErrorRouteComponent = ({
  error,
  reset,
}) => (
  <div className="mx-auto p-6 prose dark:prose-invert">
    <h1 className="">Oups</h1>
    <p>Something went wrong...</p>
    <pre>{error.message}</pre>

    <Link to="/">
      <Button>Back to Homepage</Button>
    </Link>
    <Button variant={"ghost"} onClick={reset} className="ml-2">
      Retry
    </Button>
  </div>
);
