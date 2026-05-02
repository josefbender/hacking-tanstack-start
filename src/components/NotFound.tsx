import { Button } from "@/components/ui/button";
import { IconHome } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

export const NotFound = () => {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
            <span className="text-5xl font-bold text-primary">404</span>
          </div>
          <h1 className="text-3xl font-bold ">Page Not Found</h1>
          <p className="text-muted-foreground">
            Sorry, we couldn't find the page you're looking for. It might have
            been moved or deleted.
          </p>
        </div>

        <Link to="/">
          <Button variant="outline">
            <IconHome />
            Back to Homepage
          </Button>
        </Link>
      </div>
    </div>
  );
};
