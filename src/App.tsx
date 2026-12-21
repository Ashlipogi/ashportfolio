import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ChatBotLoader from "./components/ChatBotLoader";
import Index from "./pages/Index";

const NotFound = lazy(() => import("./pages/NotFound"));
const SpotifyWidget = lazy(() => import("./components/SpotifyWidget"));

function DeferredSpotifyWidget() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const idleCallback = window.requestIdleCallback(() => setShouldLoad(true), { timeout: 1_500 });
      return () => window.cancelIdleCallback(idleCallback);
    }

    const timer = window.setTimeout(() => setShouldLoad(true), 500);
    return () => window.clearTimeout(timer);
  }, []);

  return shouldLoad ? (
    <Suspense fallback={null}>
      <SpotifyWidget />
    </Suspense>
  ) : null;
}

function shouldPlayIntro() {
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return window.location.pathname === "/" && navigation?.type !== "back_forward"
    && (!window.location.hash || navigation?.type === "reload")
    && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    && typeof HTMLDialogElement !== "undefined" && typeof HTMLDialogElement.prototype.showModal === "function"
    && typeof Element.prototype.animate === "function";
}

const App = () => {
  const [opening, setOpening] = useState(shouldPlayIntro);
  const finishIntro = useCallback(() => setOpening(false), []);

  return (
    <>
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <Routes>
          <Route path="/" element={<Index onIntroFinish={opening ? finishIntro : undefined} />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
        </Routes>
      </BrowserRouter>
      {!opening && <ChatBotLoader />}
      {!opening && <DeferredSpotifyWidget />}
      <Analytics />
    </>
  );
};

export default App;
