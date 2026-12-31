import { useCallback, useEffect, useState } from "react";
import Gallery from "./gallery/Gallery";
import LoginFlow from "./flows/Login";
import SignupFlow from "./flows/Signup";
import ConsoleFlow, { PAGE_PATHS, pageFromPath } from "./flows/Console";
import OnboardingFlow from "./flows/Onboarding";
import { hasSessionHint, logout } from "./lib/api";
import { isDemoMode } from "./flows/data";
import { Icon } from "./icons";

type View = "components" | "login" | "signup" | "console" | "onboarding" | "stp";

const VIEW_PATHS: Record<View, string> = {
  components: "/components",
  login: "/login",
  signup: "/signup",
  console: "/dashboard",
  onboarding: "/onboarding",
  stp: "/stp",
};

const CONSOLE_PATHS = new Set(Object.values(PAGE_PATHS));

function viewFromLocation(): View {
  const path = window.location.pathname;
  if (path === "/console" || path === "/plan") {
    window.history.replaceState(null, "", path === "/plan" ? "/snapshot" : "/dashboard");
    return "console";
  }
  if (path === "/login") return "login";
  if (path === "/signup") return "signup";
  if (path === "/onboarding") return "onboarding";
  if (path === "/stp") return "stp";

  if (path === "/components") return isDemoMode ? "components" : (hasSessionHint() ? "console" : "login");
  if (path === "/console" || CONSOLE_PATHS.has(path)) return "console";
  if (path === "/") {
    const h = window.location.hash.replace("#/", "");
    if (h === "login") return "login";
    if (h === "signup") return "signup";
    if (h === "onboarding") return "onboarding";
    if (h === "stp") return "stp";
    if (h === "components") return "components";
    if (hasSessionHint()) { window.history.replaceState(null, "", "/dashboard"); return "console"; }
    return "login";
  }
  return "login";
}

export default function App() {
  const [view, setView] = useState<View>(() => viewFromLocation());
  const [page, setPage] = useState(() => pageFromPath(window.location.pathname));

  const go = useCallback((v: View) => {
    const path = v === "console" ? "/dashboard" : VIEW_PATHS[v];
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
    const path = p === "dashboard" ? "/dashboard" : PAGE_PATHS[p as keyof typeof PAGE_PATHS];
    if (path && window.location.pathname !== path) window.history.pushState(null, "", path);
  }, []);

  return (
    <>
      {view === "components" && <Gallery />}
      {view === "login" && <LoginFlow onSignIn={() => go("console")} onSignup={() => go("signup")} />}
      {view === "signup" && <SignupFlow onDone={() => go("onboarding")} onSignIn={() => go("login")} />}
      {view === "console" && (
        <ConsoleFlow
          page={page}
          onPageChange={onConsolePage}
          onSignOut={() => { void logout(); go("login"); }}
        />
      )}
      {view === "onboarding" && <OnboardingFlow onDone={() => go("stp")} />}
      {view === "stp" && <SignupFlow initialStage={hasSessionHint() ? 2 : 0} onDone={() => go("console")} onSignIn={() => go("login")} />}
    </>
  );
}
