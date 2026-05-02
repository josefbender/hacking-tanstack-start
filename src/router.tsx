import { createRouter } from "@tanstack/react-router";

// Import the generated route tree
import { routeTree } from "./routeTree.gen";
import { NotFound } from "./components/NotFound";
import { DefaultErrorComponent } from "./components/DefaultErrorComponent";
import { DefaultPendingPage } from "./components/LoadingPage";


// Create a new router instance
export const getRouter = () => {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultNotFoundComponent: NotFound,
    defaultErrorComponent: DefaultErrorComponent,
    defaultPendingComponent: DefaultPendingPage,
  });

  return router;
};
