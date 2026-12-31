import { useState } from "react";
import { Button, Checkbox, Field, Input, Logo } from "../components";
import { signup } from "../lib/api";

const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

/**
 * Client-facing signup. Advisor-style onboarding: creates the login with
 * PAN as the bootstrap password (server-side, with password_change_required),
 * then continues into the guided plan quiz.
 */
export default function SignupFlow({ onDone, onSignIn }: { onDone?: () => void; onSignIn?: () => void }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pan, setPan] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const panOk = PAN_RE.test(pan.trim().toUpperCase());
  const phoneOk = phone.replace(/\D/g, "").length >= 10;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const canSubmit = name.trim().length >= 2 && emailOk && phoneOk && panOk && consent && !busy;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setBusy(true); setError(null);
    try {
      const payload = {
        name: name.trim(), email: email.trim(),
        phone: phone.replace(/\D/g, ""), pan: pan.trim().toUpperCase(),
      };
      const r = await signup(payload);
      try { sessionStorage.setItem("kw.signup", JSON.stringify(payload)); } catch { /* ignore */ }
      if (r.redirect === "/login") { onSignIn?.(); return; }
      onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: "100vh", position: "relative" }} className="kw-login">
      <style>{`@media (max-width:1024px){.kw-login{grid-template-columns:1fr !important;}.kw-login-brand{display:none !important;}.kw-login-logo{display:inline-flex !important;}}`}</style>

      <div className="kw-login-brand" style={{
        position: "relative", overflow: "hidden", padding: "36px 44px",
        background: "linear-gradient(150deg, #eef5da 0%, #dfeeB8 38%, #f6f4ee 78%)",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(23,26,23,.07) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        <div style={{ position: "relative" }}><Logo height={36} /></div>
        <div style={{ position: "relative", marginTop: "auto", maxWidth: 420 }}>
          <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.028em", lineHeight: 1.22 }}>
            Start your plan<br />in a few quiet<br />minutes<span style={{ color: "var(--red)" }}>.</span>
          </h1>
          <p style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 14, lineHeight: 1.65, maxWidth: "38ch" }}>
            Your portfolio, goals and reports — with your KaliWealth adviser in the loop.
          </p>
          <div style={{ display: "flex", gap: 8, marginTop: 22, flexWrap: "wrap" }}>
            {["Your plan", "Goals", "Reports"].map((f) => (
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

      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 28px", background: "var(--card)" }}>
        <form onSubmit={submit} style={{ width: "100%", maxWidth: 380, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ textAlign: "center", marginBottom: 4 }}><Logo height={37.5} /></div>
          <div style={{ textAlign: "center" }}>
            <h2 style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em" }}>Create your account</h2>
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 4 }}>Your PAN is your first-login password; you'll set a new one after signing in.</p>
          </div>

          <Field label="Full name">
            <Input placeholder="As on your PAN" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Field label="Email">
            <Input type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Mobile number">
            <Input type="tel" inputMode="numeric" placeholder="10-digit mobile" autoComplete="tel" value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ""))} required />
          </Field>
          <Field label="PAN">
            <Input placeholder="ABCDE1234F" value={pan} maxLength={10} autoComplete="off"
              onChange={(e) => setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} required />
          </Field>

          <label style={{ display: "flex", alignItems: "flex-start", gap: 9, fontSize: 12, color: "var(--muted)", lineHeight: 1.55, cursor: "pointer" }}>
            <Checkbox checked={consent} onChange={setConsent} label="I agree" />
            <span>I consent to KaliWealth (AMFI-registered MFD, ARN-301185) creating my account and contacting me about my plan. Mutual fund investments are subject to market risks.</span>
          </label>

          {error ? <p role="alert" style={{ fontSize: 13, color: "var(--red)" }}>{error}</p> : null}

          <Button size="lg" type="submit" style={{ width: "100%" }} disabled={!canSubmit}>
            {busy ? "Creating account…" : "Create account"}
          </Button>

          <p style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "center", marginTop: 2 }}>
            Already have an account?{" "}
            <button type="button" onClick={onSignIn} style={{ background: "none", border: "none", fontSize: 12.5, fontWeight: 500, color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>
              Sign in
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}
