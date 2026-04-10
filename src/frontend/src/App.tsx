import { Toaster } from "@/components/ui/sonner";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Suspense, lazy } from "react";
import AdminPage from "./pages/AdminPage";
import HomePage from "./pages/HomePage";

const SuggestionsPage = lazy(() => import("./pages/SuggestionsPage"));
const OwnerPanel = lazy(() => import("./pages/OwnerPanel"));

function PageLoader() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
    </div>
  );
}

const rootRoute = createRootRoute();

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});

const suggestionsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/suggestions",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <SuggestionsPage />
    </Suspense>
  ),
});

const ownerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/owner",
  component: () => (
    <Suspense fallback={<PageLoader />}>
      <OwnerPanel />
    </Suspense>
  ),
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  adminRoute,
  suggestionsRoute,
  ownerRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  );
}
