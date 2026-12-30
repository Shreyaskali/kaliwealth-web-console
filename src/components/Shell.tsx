import { useState, type ReactNode } from "react";
import { Logo, LogoMark } from "./Logo";
import { Avatar } from "./Badge";
import { TopSearch } from "./Input";
import { Icon } from "../icons";

/* ---------- Sidebar (light, grouped, reference ERP pattern) ---------- */

export function SidebarShell({
  groups, activeId, onNavigate, onHome, footer, help,
}: {
  groups: { label: string; items: { id: string; label: string; icon: ReactNode; badge?: string }[] }[];
  activeId: string;
  onNavigate: (id: string) => void;
  onHome?: () => void;
  footer?: ReactNode;
  help?: { title: string; lines: string[] };
}) {
  return (
    <aside className="kw-sidebar" style={{
      background: "rgba(255,255,255,.45)", backdropFilter: "blur(20px) saturate(1.7)", WebkitBackdropFilter: "blur(20px) saturate(1.7)", borderRight: "1px solid rgba(255,255,255,.55)", boxShadow: "inset -1px 0 0 rgba(23,26,23,.05)",
      position: "sticky", top: 0, height: "100vh",
      display: "flex", flexDirection: "column", padding: "16px 12px 12px",
      overflow: "hidden", minWidth: 0, boxSizing: "border-box",
    }}>
      <button
        type="button"
        aria-label="Go to Dashboard"
        onClick={() => (onHome ?? (() => onNavigate("dashboard")))()}
        style={{ background: "none", border: "none", padding: "2px 8px 10px", cursor: "pointer", display: "flex", alignSelf: "flex-start" }}
      >
        <Logo height={35} />
      </button>

      <nav aria-label="Console" style={{ marginTop: 2, minWidth: 0, overflow: "hidden" }}>
        {groups.map((g) => (
          <div key={g.label}>
            <div style={{
              fontSize: 9.5, fontWeight: 500, letterSpacing: "0.14em", textTransform: "uppercase",
              color: "var(--faint)", padding: "14px 10px 5px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
            }}>{g.label}</div>
            {g.items.map((it) => {
              const active = it.id === activeId;
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => onNavigate(it.id)}
                  aria-current={active ? "page" : undefined}
                  style={{
                    display: "flex", alignItems: "center", gap: 10, width: "100%", minWidth: 0, boxSizing: "border-box",
                    padding: "7px 10px", borderRadius: 7, border: "none",
                    background: active ? "rgba(205,224,161,.55)" : "transparent", backdropFilter: active ? "blur(8px)" : undefined, WebkitBackdropFilter: active ? "blur(8px)" : undefined,
                    color: active ? "var(--ink)" : "var(--muted)",
                    fontSize: 13, fontWeight: active ? 500 : 500, textAlign: "left",
                    transition: "background .18s, color .18s",
                  }}
                  onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = "var(--lime-tint)"; }}
                  onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = "transparent"; }}
                >
                  <span style={{ display: "flex", color: active ? "var(--ink)" : "var(--faint)" }}>{it.icon}</span>
                  <span style={{ flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={it.label}>{it.label}</span>
                  {it.badge ? (
                    <span className="mono num" style={{
                      fontSize: 10, padding: "1px 6px", borderRadius: 99,
                      border: "1px solid var(--line-2)", color: "var(--muted)", background: "var(--card)",
                    }}>{it.badge}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div style={{ marginTop: "auto" }}>
        {help && (
          <div style={{ position: "relative", padding: "10px 8px 2px" }} className="kw-help">
            <button
              type="button"
              aria-label={help.title}
              style={{
                width: 30, height: 30, borderRadius: "50%", border: "1px solid var(--line-2)",
                background: "var(--card)", color: "var(--muted)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 500, lineHeight: 1 }}>?</span>
            </button>
            <div className="kw-help-tip" style={{
              position: "absolute", left: 8, bottom: "calc(100% + 8px)", width: 248, zIndex: 60,
              background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 10,
              boxShadow: "var(--shadow-pop)", padding: "13px 15px",
              opacity: 0, pointerEvents: "none", transform: "translateY(4px)",
              transition: "opacity .18s, transform .18s",
            }}>
              <div style={{ fontSize: 12.5, fontWeight: 500, color: "var(--ink)" }}>{help.title}</div>
              {help.lines.map((l) => (
                <div key={l} style={{ fontSize: 12, color: "var(--muted)", marginTop: 4, lineHeight: 1.55 }}>{l}</div>
              ))}
            </div>
            <style>{`.kw-help:hover .kw-help-tip, .kw-help:focus-within .kw-help-tip { opacity: 1 !important; transform: translateY(0) !important; pointer-events: auto !important; }`}</style>
          </div>
        )}
        {footer}
      </div>
    </aside>
  );
}

export function UserFooter({ name, email, actions }: { name: string; email: string; actions?: ReactNode }) {
  return (
    <div style={{ borderTop: "1px solid var(--line)", padding: "12px 8px 2px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar name={name} size={34} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
          <div style={{ fontSize: 11.5, color: "var(--faint)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{email}</div>
        </div>
        {actions}
      </div>
    </div>
  );
}

/* ---------- Topbar ---------- */

export function Topbar({
  crumb, search, onSearch, onSearchSubmit, searchOpen, searchMatches, onPickSearch, onNotifications, onHome, rightChip, avatarName, avatarEmail, shortcut, onProfile, onSignOut,
}: {
  crumb: string[];
  search: string;
  onSearch: (v: string) => void;
  onSearchSubmit?: () => void;
  searchOpen?: boolean;
  searchMatches?: [string, string][];
  onPickSearch?: (id: string) => void;
  onNotifications?: () => void;
  onHome?: () => void;
  rightChip?: ReactNode;
  avatarName?: string;
  avatarEmail?: string;
  shortcut?: ReactNode;
  onProfile?: () => void;
  onSignOut?: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header style={{
      position: "sticky", top: 0, zIndex: 30,
      background: "rgba(255,255,255,.5)", backdropFilter: "blur(20px) saturate(1.7)", WebkitBackdropFilter: "blur(20px) saturate(1.7)",
      borderBottom: "1px solid rgba(255,255,255,.55)", boxShadow: "inset 0 -1px 0 rgba(23,26,23,.05)",
    }}>
      <div style={{
        display: "flex", alignItems: "center", gap: 16,
        padding: "10px clamp(20px,3vw,36px)", maxWidth: 1280, margin: "0 auto",
      }}>
        <button
          type="button"
          aria-label="Go to Dashboard"
          onClick={onHome}
          className="kw-top-logo"
          style={{ display: "none", alignItems: "center", flexShrink: 0, background: "none", border: "none", padding: 0, cursor: "pointer" }}
        >
          <LogoMark size={32.5} />
        </button>
        <div style={{ fontSize: 12.5, color: "var(--faint)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {crumb.map((c, i) => (
            <span key={i}>
              {i > 0 ? <span style={{ margin: "0 6px" }}>/</span> : null}
              <span style={i === crumb.length - 1 ? { color: "var(--ink)", fontWeight: 500 } : undefined}>{c}</span>
            </span>
          ))}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <TopSearch value={search} onChange={onSearch} onSubmit={onSearchSubmit} open={searchOpen} matches={searchMatches} onPick={onPickSearch} />
        </div>
        {rightChip}
        {shortcut}
        <button
          type="button"
          aria-label="Notifications"
          onClick={onNotifications}
          style={{
            width: 34, height: 34, borderRadius: 8, border: "1px solid rgba(255,255,255,.65)",
            background: "rgba(255,255,255,.55)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", color: "var(--muted)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, position: "relative",
          }}
        >
          {Icon.bell({ size: 16 })}
          <span style={{ position: "absolute", top: 7, right: 8, width: 6, height: 6, borderRadius: "50%", background: "var(--red)" }} />
        </button>
        {avatarName ? (
          <div style={{ position: "relative" }}>
            <button
              type="button"
              aria-label="Profile"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              style={{ background: "none", border: "none", padding: 0, display: "flex", borderRadius: 9 }}
            >
              <Avatar name={avatarName} size={34} bg="var(--paper-2)" />
            </button>
            {menuOpen && (
              <>
                <div style={{ position: "fixed", inset: 0, zIndex: 40 }} onClick={() => setMenuOpen(false)} />
                <div role="menu" style={{
                  position: "absolute", right: 0, top: "calc(100% + 8px)", width: 232, zIndex: 41,
                  background: "var(--card)", border: "1px solid var(--line-2)", borderRadius: 12,
                  boxShadow: "var(--shadow-pop)", padding: 6,
                }}>
                  <div style={{ padding: "9px 11px 10px", borderBottom: "1px solid var(--line)", marginBottom: 5 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 500 }}>{avatarName}</div>
                    {avatarEmail ? <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 1 }}>{avatarEmail}</div> : null}
                  </div>
                  {onProfile && (
                    <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); onProfile(); }} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", textAlign: "left", padding: "8px 11px", borderRadius: 8, border: "none", background: "none", fontSize: 13, color: "var(--ink-2)" }}>
                      <span style={{ display: "flex", color: "var(--muted)" }}>{Icon.settings({ size: 15 })}</span>
                      Profile & settings
                    </button>
                  )}
                  {onSignOut && (
                    <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); onSignOut(); }} style={{ display: "flex", alignItems: "center", gap: 9, width: "100%", textAlign: "left", padding: "8px 11px", borderRadius: 8, border: "none", background: "none", fontSize: 13, color: "var(--ink-2)" }}>
                      <span style={{ display: "flex", color: "var(--muted)" }}>{Icon.logout({ size: 15 })}</span>
                      Sign out
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ) : null}
      </div>
    </header>
  );
}

/**
 * Floating pill nav for tablet/mobile (website-style): glass pill bar fixed
 * to the bottom, horizontally scrollable items, lime-soft active pill.
 * Rendered only under the shell's <=900px breakpoint (CSS display).
 */
export function MobilePillNav({
  items, activeId, onNavigate, onHome, helpLines,
}: {
  items: { id: string; label: string; icon: ReactNode }[];
  activeId: string;
  onNavigate: (id: string) => void;
  onHome?: () => void;
  helpLines?: string[];
}) {
  const [tipOpen, setTipOpen] = useState(false);
  return (
    <div className="kw-pillnav" style={{
      position: "fixed", left: 12, right: 12, bottom: 12, zIndex: 90,
      display: "none", justifyContent: "center", pointerEvents: "none",
    }}>
      {tipOpen && helpLines && (
        <div style={{
          position: "absolute", bottom: "calc(100% + 10px)", right: 4, width: 260,
          background: "rgba(255,255,255,.92)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
          border: "1px solid var(--line-2)", borderRadius: 12, boxShadow: "var(--shadow-pop)",
          padding: "13px 15px", pointerEvents: "auto",
        }}>
          <div style={{ fontSize: 12.5, fontWeight: 500 }}>Need help?</div>
          {helpLines.map((l) => (
            <div key={l} style={{ fontSize: 12, color: "var(--muted)", marginTop: 4, lineHeight: 1.55 }}>{l}</div>
          ))}
        </div>
      )}
      <div style={{
        pointerEvents: "auto", display: "flex", alignItems: "center", gap: 2, maxWidth: "100%",
        background: "rgba(255,255,255,.58)", backdropFilter: "blur(22px) saturate(1.8)", WebkitBackdropFilter: "blur(22px) saturate(1.8)",
        border: "1px solid rgba(255,255,255,.7)", borderRadius: 999, padding: 6,
        boxShadow: "0 16px 40px -14px rgba(23,26,23,.28), inset 0 1px 0 rgba(255,255,255,.8)",
      }}>
        <div style={{ display: "flex", gap: 2, overflowX: "auto", scrollbarWidth: "none" }}>
          {items.map((it) => {
            const active = it.id === activeId;
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => onNavigate(it.id)}
                aria-current={active ? "page" : undefined}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 12px",
                  borderRadius: 999, border: "none", whiteSpace: "nowrap", flexShrink: 0,
                  background: active ? "var(--lime)" : "transparent",
                  color: active ? "var(--ink)" : "var(--muted)",
                  fontSize: 12.5, fontWeight: 500,
                }}
              >
                <span style={{ display: "flex" }}>{it.icon}</span>
                {it.label}
              </button>
            );
          })}
        </div>
        {helpLines && (
          <button
            type="button"
            aria-label="Help"
            onClick={() => setTipOpen((v) => !v)}
            style={{
              width: 34, height: 34, borderRadius: "50%", flexShrink: 0, marginLeft: 4,
              border: "1px solid var(--line-2)", background: "var(--card)", color: "var(--muted)",
              fontSize: 14, fontWeight: 500,
            }}
          >?</button>
        )}
      </div>
      <style>{`@media (max-width:1024px){.kw-pillnav{display:flex !important;}}`}</style>
    </div>
  );
}
