import { Suspense, lazy, useEffect } from "react";
import { MotionConfig } from "motion/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route, Switch } from "wouter";
import ErrorBoundary from "@/components/ErrorBoundary";
import SmoothScroll from "@/components/motion/SmoothScroll";
import { useRouteWipe } from "@/components/motion/RouteWipe";
import { KITS, useKit } from "@/lib/kit";
import { legible, rgbTriplet } from "@/lib/legible";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const Legal = lazy(() => import("@/pages/Legal"));
const RunIn = lazy(() => import("@/pages/RunIn"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 30000),
      refetchOnWindowFocus: false,
    },
  },
});

function Routes() {
  const { shown, wipe } = useRouteWipe();
  return (
    <>
      <Suspense fallback={<div style={{ height: "100vh", background: "var(--paper)" }} />}>
        <Switch location={shown}>
          <Route path="/" component={Dashboard} />
          <Route path="/legal" component={Legal} />
          <Route path="/run-in" component={RunIn} />
          <Route component={Dashboard} />
        </Switch>
      </Suspense>
      {wipe}
    </>
  );
}

export default function App() {
  const kit = useKit();

  useEffect(() => {
    const k = KITS[kit];
    const root = document.documentElement.style;
    root.setProperty("--accent", k.fill);
    root.setProperty("--accent-rgb", rgbTriplet(k.fill));
    root.setProperty("--accent-on-light", legible(k.ink, "#e8e1d2"));
    root.setProperty("--accent-on-dark", legible(k.bright, "#131313"));
    root.setProperty("--on-accent", k.on);
  }, [kit]);

  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
          <a href="#main-content" className="skip">Skip to content</a>
          <SmoothScroll />
          <main id="main-content">
            <Routes />
          </main>
        </ErrorBoundary>
      </QueryClientProvider>
    </MotionConfig>
  );
}
