import { useCallback, useEffect, useState } from "react";
import Gallery from "./gallery/Gallery";
import LoginFlow from "./flows/Login";
import ConsoleFlow, { PAGE_PATHS, pageFromPath } from "./flows/Console";
import OnboardingFlow from "./flows/Onboarding";
import FlowsBoard from "./flows/FlowsBoard";
import { hasSessionHint, logout } from "./lib/api";
import { Icon } from "./icons";

type View = "components" | "login" | "console" | "onboarding" | "flows";

const VIEW_PATHS: Record<View, string> = {
  components: "/components",
  login: "/login",
  console: "/console",
  onboarding: "/onboarding",
  flows: "/flows",
};

const CONSOLE_PATHS = new Set(Object.values(PAGE_PATHS));

function viewFromLocation(): View {
  const path = window.location.pathname;
  if (path === "/login") return "login";
  if (path === "/onboarding") return "onboarding";
  if (path === "/flows") return "flows";
  if (path === "/components") return "components";
  if (path === "/console" || CONSOLE_PATHS.has(path)) return "console";
  if (path === "/") {
    const h = window.location.hash.replace("#/", "");
    if (h === "login") return "login";
    if (h === "onboarding") return "onboarding";
    if (h === "flows") return "flows";
    if (h === "components") return "components";
    return hasSessionHint() ? "console" : "login";
  }
  return "login";
}

export default function App() {
  const [view, setView] = useState<View>(() => viewFromLocation());
  const [page, setPage] = useState(() => pageFromPath(window.location.pathname));

  const go = useCallback((v: View) => {
    const path = VIEW_PATHS[v];
    if (window.location.pathname !== path) window.history.pushState(null, "", path);
    setView(v);
    if (v === "console") setPage("dashboard");
  }, []);

  useEffect(() => {
    const onPop = () => {
      setView(viewFromLocation());
      setPage(pageFromPath(window.location.pathname));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const onConsolePage = useCallback((p: Parameters<typeof setPage>[0]) => {
    setPage(p);
    const path = PAGE_PATHS[p as keyof typeof PAGE_PATHS];
    if (path && window.location.pathname !== path) window.history.pushState(null, "", path);
  }, []);

  return (
    <>
      {view === "components" && <Gallery />}
      {view === "login" && <LoginFlow onSignIn={() => go("console")} />}
      {view === "console" && (
        <ConsoleFlow
          page={page}
          onPageChange={onConsolePage}
          onSignOut={() => { void logout(); go("login"); }}
        />
      )}
      {view === "onboarding" && <OnboardingFlow onDone={() => go("console")} />}
      {view === "flows" && <FlowsBoard />}
    </>
  );
}
