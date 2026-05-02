import { Button } from "@/components/ui/button";
import {
    IconExclamationCircleFilled,
    IconHome,
    IconRefresh,
} from "@tabler/icons-react";
import type { ErrorRouteComponent } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";

export const ErrorLoadingPost: ErrorRouteComponent = ({ error, reset }) => (
  <div className="min-h-[60vh] flex items-center justify-center p-6">
    <div className="max-w-md w-full text-center space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/20 mb-4">
          <IconExclamationCircleFilled className="size-16 text-red-400 " />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
          Oops!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Something went wrong while loading this post.
        </p>
      </div>

      {error.message && (
        <details className="text-left">
          <summary className="cursor-pointer text-sm text-gray-500 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            View error details
          </summary>
          <pre className="mt-2 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg text-xs overflow-auto text-red-600 dark:text-red-400">
            {error.message}
          </pre>
        </details>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button onClick={reset}>
          <IconRefresh />
          Try Again
        </Button>
        <Link to="/" className="flex-1 sm:flex-none">
          <Button variant="outline" className="w-full">
            <IconHome />
            Back to Homepage
          </Button>
        </Link>
      </div>
    </div>
  </div>
);
