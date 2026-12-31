import { useEffect, useState } from "react";
import { Button, Checkbox, Field, Input, Logo } from "../components";
import { fetchHealth, login } from "../lib/api";

/**
 * Flow: Sign-in (assembled from components).
 * Left: soft lime gradient brand panel. Right: minimal form.
 */
export default function LoginFlow({ onSignIn, onSignup }: { onSignIn?: () => void; onSignup?: () => void }) {
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    fetchHealth().then((h) => setDemoMode(h.mode === "demo")).catch(() => setDemoMode(false));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      await login(email.trim(), password);
      onSignIn?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: "100vh", position: "relative" }} className="kw-login">
      <style>{`
        @media (max-width:1200px){
          .kw-login{
            grid-template-columns:1fr !important;
            background:radial-gradient(rgba(23,26,23,.07) 1px, transparent 1px) 0 0 / 20px 20px,
              linear-gradient(150deg,#eef5da 0%,#dfeeB8 38%,#f6f4ee 78%) !important;
          }
          .kw-login-brand{display:none !important;}
          .kw-login-logo{display:flex !important;}
          .kw-login-form{background:transparent !important;}
        }
      `}</style>

      {/* brand panel */}
      <div className="kw-login-brand" style={{
        position: "relative", overflow: "hidden", padding: "36px 44px",
        background: "linear-gradient(150deg, #eef5da 0%, #dfeeB8 38%, #f6f4ee 78%)",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(23,26,23,.07) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        <div style={{ position: "relative" }}>
          <Logo height={36} />
        </div>
        <div style={{ position: "relative", marginTop: "auto", maxWidth: 420 }}>
          <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.028em", lineHeight: 1.22 }}>
            Your money, goals<br />and plan — in one<br />calm place<span style={{ color: "var(--red)" }}>.</span>
          </h1>
          <p style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 14, lineHeight: 1.65, maxWidth: "38ch" }}>
            Behaviour technology for India's investors, with humans in the loop.
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 22, flexWrap: "wrap" }}>
            {["Portfolio", "Goals", "Reports"].map((f) => (
              <span key={f} style={{
                display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 500,
                background: "rgba(255,255,255,.65)", border: "1px solid rgba(23,26,23,.1)",
                borderRadius: 8, padding: "6px 11px", backdropFilter: "blur(4px)",
              }}>
                <span style={{ width: 6, height: 6, borderRadius: 2, background: "var(--lime-bright)", border: "1px solid rgba(23,26,23,.25)" }} />
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* form */}
      <div className="kw-login-form" style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 28px", background: "var(--card)" }}>
        <form
          style={{ width: "100%", maxWidth: 360, display: "flex", flexDirection: "column", gap: 16 }}
          onSubmit={submit}
        >
          <div style={{ textAlign: "center", marginBottom: 6 }}>
            <Logo height={37.5} />
          </div>
          <div style={{ textAlign: "center" }}>
            <h2 style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em" }}>Sign in</h2>
          </div>

          <Field label="Email">
            <Input type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Password">
            <Input type="password" placeholder="Enter password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          {error ? <p role="alert" style={{ fontSize: 13, color: "var(--red)" }}>{error}</p> : null}

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "var(--muted)", cursor: "pointer" }}>
              <Checkbox checked={remember} onChange={setRemember} label="Remember me" />
              Remember me
            </label>
            <button type="button" style={{ background: "none", border: "none", fontSize: 12.5, fontWeight: 500, color: "var(--muted)" }}>
              Forgot password?
            </button>
          </div>

          <Button size="lg" style={{ width: "100%" }} type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </Button>

          {demoMode ? (
            <Button variant="secondary" size="lg" style={{ width: "100%" }} disabled={busy}
              onClick={async () => { setBusy(true); setError(null); try { await login("demo@kaliwealth.in", "kaliwealth-demo"); onSignIn?.(); } catch (e) { setError(e instanceof Error ? e.message : "Demo sign-in failed."); } finally { setBusy(false); } }}>
              View demo console
            </Button>
          ) : null}

          <p style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "center", marginTop: demoMode ? 0 : 6 }}>
            New to KaliWealth?{" "}
            <button type="button" onClick={onSignup} style={{ background: "none", border: "none", fontSize: 12.5, fontWeight: 500, color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>
              Create your account
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
