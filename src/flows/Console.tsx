import { useEffect, useState } from "react";
import { Badge, Icon, MobilePillNav, SidebarShell, Topbar } from "../components";
import DashboardPage from "./pages/DashboardPage";
import PortfolioPage from "./pages/PortfolioPage";
import PlanPage from "./pages/PlanPage";
import { JournalPage, OrdersPage, SpendsPage } from "./pages/BehaviourPage";
import { DocumentsPage, TaxPage } from "./pages/RecordsPage";
import SettingsPage from "./pages/SettingsPage";
import ResearchPage from "./pages/ResearchPage";
import MessagesPage from "./pages/MessagesPage";
import NotificationsPage from "./pages/NotificationsPage";
import SignupFlow from "./Signup";
import { investor, applyOverview, reports, inrL } from "./data";
import { fetchOverview } from "../lib/api";

type PageId =
  | "dashboard" | "holdings" | "reports" | "tax"
  | "snapshot" | "goals" | "journal" | "orders" | "spends"
  | "documents" | "settings" | "research" | "messages" | "notifications" | "stp";

const TITLES: Record<PageId, string> = {
  dashboard: "Dashboard",
  holdings: "Portfolio",
  reports: "Reports & SIPs",
  tax: "Tax & gains",
  snapshot: "Snapshot",
  goals: "Goals",
  journal: "Journal",
  orders: "Orders & triggers",
  spends: "Spends",
  documents: "Documents",
  settings: "Settings",
  research: "Research",
  messages: "Messages",
  notifications: "Notifications",
  stp: "BSE setup",
};

/**
 * Console shell — individual pages assembled from the component kit.
 * Navigation mirrors the client app LLD: Dashboard · Portfolio (Holdings/
 * Reports) · Plan (Snapshot/Goals) · Journal · Orders · Spends · Tax ·
 * Documents (vault) · Settings. Backend wiring comes after page approval.
 */
export const PAGE_PATHS: Record<PageId, string> = {
  dashboard: "/dashboard",
  holdings: "/portfolio",
  reports: "/reports",
  tax: "/tax",
  snapshot: "/snapshot",
  goals: "/goals",
  journal: "/journal",
  orders: "/orders",
  spends: "/spends",
  documents: "/documents",
  settings: "/settings",
  research: "/research",
  messages: "/messages",
  notifications: "/notifications",
  stp: "/stp",
};

export function pageFromPath(path: string): PageId {
  const hit = (Object.entries(PAGE_PATHS) as [PageId, string][]).find(([, p]) => p === path);
  return hit ? hit[0] : "dashboard";
}

export default function ConsoleFlow({
  onSignOut, page: controlledPage, onPageChange, demo = false,
}: {
  onSignOut?: () => void;
  page?: PageId;
  onPageChange?: (p: PageId) => void;
  demo?: boolean;
}) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (demo) return;
    let alive = true;
    fetchOverview()
      .then((o) => { if (!alive) return; applyOverview(o); setTick((t) => t + 1); })
      .catch((err) => { if (alive && err instanceof Error && /expired|Missing session/i.test(err.message)) onSignOut?.(); });
    return () => { alive = false; };
  }, [onSignOut, demo]);
  const [internalPage, setInternalPage] = useState<PageId>("dashboard");
  const page = controlledPage ?? internalPage;
  const setPage = (p: PageId) => { setInternalPage(p); onPageChange?.(p); };
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  function go(id: string) {
    const resolved = id === "notif" ? "notifications" : id;
    if (Object.prototype.hasOwnProperty.call(TITLES, resolved)) setPage(resolved as PageId);
  }

  const matches = (Object.entries(TITLES) as [PageId, string][])
    .filter(([id, title]) => !search.trim() || title.toLowerCase().includes(search.trim().toLowerCase()) || id.includes(search.trim().toLowerCase()))
    .slice(0, 8);

  function submitSearch() {
    if (matches.length) { setPage(matches[0][0]); setSearch(""); setSearchOpen(false); }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "228px minmax(0,1fr)", alignItems: "start", minHeight: "100vh" }} className="kw-console">
      <style>{`
        @media (max-width:1024px){
          .kw-console{grid-template-columns:1fr !important;}
          .kw-console .kw-sidebar{display:none !important;}
          .kw-top-logo{display:inline-flex !important;}
          .kw-console main{padding-bottom:104px !important;}
        }
      `}</style>

      <SidebarShell
        groups={[
          { label: "Overview", items: [
            { id: "dashboard", label: "Dashboard", icon: Icon.dashboard({ size: 16 }) },
          ] },
          { label: "Portfolio", items: [
            { id: "holdings", label: "Holdings", icon: Icon.chart({ size: 16 }) },
            { id: "reports", label: "Reports & SIPs", icon: Icon.file({ size: 16 }) },
            { id: "tax", label: "Tax & gains", icon: Icon.percent({ size: 16 }) },
          ] },
          { label: "Plan", items: [
            { id: "snapshot", label: "Snapshot", icon: Icon.target({ size: 16 }) },
            { id: "goals", label: "Goals", icon: Icon.plan({ size: 16 }) },
          ] },
          { label: "Behaviour", items: [
            { id: "journal", label: "Journal", icon: Icon.plan({ size: 16 }) },
            { id: "orders", label: "Orders & triggers", icon: Icon.repeat({ size: 16 }) },
            { id: "spends", label: "Spends", icon: Icon.wallet({ size: 16 }) },
          ] },
          { label: "General", items: [
            { id: "documents", label: "Documents", icon: Icon.folder({ size: 16 }) },
            { id: "notifications", label: "Notifications", icon: Icon.bell({ size: 16 }), badge: "2" },
            { id: "settings", label: "Settings", icon: Icon.settings({ size: 16 }) },
            { id: "research", label: "Research", icon: Icon.search({ size: 16 }) },
            { id: "messages", label: "Messages", icon: Icon.plan({ size: 16 }) },
            { id: "stp", label: "BSE setup", icon: Icon.checkCircle({ size: 16 }) },
          ] },
        ]}
        activeId={page}
        onNavigate={go}
        onHome={() => setPage("dashboard")}
        help={{ title: "Need help?", lines: ["Talk to the KaliWealth team — hello@kaliwealth.in", "KaliWealth is an AMFI-registered Mutual Fund Distributor (ARN-301185). We earn distribution commission from AMCs, disclosed in scheme documents."] }}
      />

      <div style={{ minWidth: 0 }}>
        <Topbar
          crumb={["Console", TITLES[page]]}
          search={search}
          onSearch={(v) => { setSearch(v); setSearchOpen(true); }}
          onSearchSubmit={submitSearch}
          onNotifications={() => setPage("notifications")}
          onHome={() => setPage("dashboard")}
          searchOpen={searchOpen}
          searchMatches={matches}
          onPickSearch={(p: string) => { if (p && p !== "__close__") { setPage(p as PageId); setSearch(""); } setSearchOpen(false); }}
          avatarName={investor.name}
          avatarEmail={investor.email}
          onProfile={() => go("settings")}
          onSignOut={onSignOut}
          shortcut={
            <button
              type="button"
              onClick={() => setPage("orders")}
              aria-label="Orders shortcut"
              style={{
                display: "inline-flex", alignItems: "center", gap: 7, height: 34, padding: "0 13px",
                borderRadius: 8, border: "1px solid rgba(255,255,255,.65)", background: "rgba(255,255,255,.55)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
                color: "var(--ink-2)", fontSize: 12.5, fontWeight: 500, whiteSpace: "nowrap", flexShrink: 0,
              }}
            >
              <span style={{ display: "flex", color: "var(--muted)" }}>{Icon.repeat({ size: 15 })}</span>
              Orders
            </button>
          }
          rightChip={
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 7, height: 34, padding: "0 12px",
              borderRadius: 8, background: "rgba(205,224,161,.55)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,.65)",
              fontSize: 12.5, fontWeight: 500, whiteSpace: "nowrap",
            }} className="num">
              {Icon.wallet({ size: 15 })} {reports[0] ? inrL(reports[0].value) : "—"}
            </span>
          }
        />

        <main style={{ padding: "32px clamp(24px,3.5vw,44px) 56px", maxWidth: 1280, margin: "0 auto" }}>
          {page === "dashboard" && <DashboardPage go={go} />}
          {page === "holdings" && <PortfolioPage initial="holdings" />}
          {page === "reports" && <PortfolioPage initial="reports" />}
          {page === "tax" && <TaxPage />}
          {page === "snapshot" && <PlanPage initial="snapshot" onNavigate={go} />}
          {page === "goals" && <PlanPage initial="goals" onNavigate={go} />}
          {page === "journal" && <JournalPage />}
          {page === "orders" && <OrdersPage />}
          {page === "spends" && <SpendsPage />}
          {page === "documents" && <DocumentsPage />}
          {page === "research" && <ResearchPage />}
          {page === "messages" && <MessagesPage />}
          {page === "settings" && <SettingsPage />}
          {page === "notifications" && <NotificationsPage go={go} />}
          {page === "stp" && <SignupFlow initialStage={2} onDone={() => go("dashboard")} />}
          <p style={{ fontSize: 11.5, color: "var(--faint)", lineHeight: 1.65, maxWidth: "80ch", marginTop: 18 }}>
            Mutual fund investments are subject to market risks — please read all scheme-related documents carefully. Past performance is not indicative of future returns.
          </p>
        </main>
      </div>

      <MobilePillNav
        items={[
          { id: "dashboard", label: "Home", icon: Icon.dashboard({ size: 16 }) },
          { id: "holdings", label: "Holdings", icon: Icon.chart({ size: 16 }) },
          { id: "reports", label: "Reports", icon: Icon.file({ size: 16 }) },
          { id: "tax", label: "Tax", icon: Icon.percent({ size: 16 }) },
          { id: "snapshot", label: "Snapshot", icon: Icon.target({ size: 16 }) },
          { id: "goals", label: "Goals", icon: Icon.plan({ size: 16 }) },
          { id: "journal", label: "Journal", icon: Icon.plan({ size: 16 }) },
          { id: "orders", label: "Orders", icon: Icon.repeat({ size: 16 }) },
          { id: "spends", label: "Spends", icon: Icon.wallet({ size: 16 }) },
          { id: "documents", label: "Docs", icon: Icon.folder({ size: 16 }) },
          { id: "settings", label: "Settings", icon: Icon.settings({ size: 16 }) },
          { id: "research", label: "Research", icon: Icon.search({ size: 16 }) },
          { id: "messages", label: "Messages", icon: Icon.plan({ size: 16 }) },
          { id: "stp", label: "BSE", icon: Icon.checkCircle({ size: 16 }) },
        ]}
        activeId={page}
        onNavigate={go}
        helpLines={["Talk to the KaliWealth team — hello@kaliwealth.in", "KaliWealth is an AMFI-registered Mutual Fund Distributor (ARN-301185). We earn distribution commission from AMCs, disclosed in scheme documents."]}
      />
    </div>
  );
}
