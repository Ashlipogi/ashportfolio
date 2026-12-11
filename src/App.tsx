import { lazy, Suspense, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import ChatBotLoader from "./components/ChatBotLoader";
import Index from "./pages/Index";

const NotFound = lazy(() => import("./pages/NotFound"));
const SpotifyWidget = lazy(() => import("./components/SpotifyWidget"));

function DeferredSpotifyWidget() {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if ("requestIdleCallback" in window) {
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

const App = () => (
  <>
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <Routes>
        <Route path="/" element={<Index />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
      </Routes>
    </BrowserRouter>
    <ChatBotLoader />
    <DeferredSpotifyWidget />
    <Analytics />
  </>
);

export default App;
