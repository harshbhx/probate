import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";
import type { Summary } from "./lib/api";
import { useApi, useTitle } from "./lib/hooks";
import { Footer, MobileTabs, Nav, Page } from "./components/ui/Shell";
import { NotFoundCertificate } from "./components/ui/Absence";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";
import { Home } from "./pages/Home";
import { Trial, TrialIndex } from "./pages/Trial";
import { Generation } from "./pages/Generation";
import { Instincts } from "./pages/Instincts";
import { Evidence } from "./pages/Evidence";
import { Judges } from "./pages/Judges";
import { Start } from "./pages/Start";

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]); // braces: scrollTo returns a promise in new browsers, and an effect must not return one
  return null;
}

function NotFoundTitle() {
  useTitle("Not in the register");
  return null;
}

export default function App() {
  const { data: summary } = useApi<Summary>("/api/summary", 15000);
  const mode = summary?.mode;
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-moon focus:px-4 focus:py-2 focus:text-night">
        Skip to content
      </a>
      <ScrollTop />
      <Nav summary={summary} />
      <ErrorBoundary>
      <Routes>
        <Route path="/" element={<Home summary={summary} />} />
        <Route path="/trial" element={<TrialIndex summary={summary} />} />
        <Route path="/trial/:gen" element={<Trial mode={mode} />} />
        <Route path="/gen/:gen" element={<Generation mode={mode} />} />
        <Route path="/instincts" element={<Instincts mode={mode} />} />
        <Route path="/evidence" element={<Evidence summary={summary} />} />
        <Route path="/judges" element={<Judges summary={summary} />} />
        <Route path="/start" element={<Start />} />
        <Route
          path="*"
          element={
            <Page>
              <NotFoundTitle />
              <NotFoundCertificate />
            </Page>
          }
        />
      </Routes>
      </ErrorBoundary>
      <Footer />
      <MobileTabs />
    </MotionConfig>
  );
}
