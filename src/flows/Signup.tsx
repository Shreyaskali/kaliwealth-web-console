import { useEffect, useState } from "react";
import {
  Badge, Button, Card, Checkbox, Field, InfoBanner, Input, Logo, Select,
} from "../components";
import {
  emailOtpStart, emailOtpVerify, signup, stpAuthLink, stpCreateUcc, stpRegisterMandate, stpSaveKyc, stpStatus,
  type StpCheck,
} from "../lib/api";

const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const STAGES = ["Your account", "Email confirmation", "KYC details", "Verification", "BSE UCC & auth", "SIP mandate"];
const OCCUPATIONS = [
  ["02", "Services"], ["01", "Business"], ["03", "Professional"],
  ["04", "Agriculture"], ["05", "Retired"], ["06", "Housewife"], ["07", "Student"], ["08", "Others"],
];
const STATES = [
  ["MH", "Maharashtra"], ["DL", "Delhi"], ["KA", "Karnataka"], ["TN", "Tamil Nadu"],
  ["TS", "Telangana"], ["GJ", "Gujarat"], ["WB", "West Bengal"], ["UP", "Uttar Pradesh"],
  ["KL", "Kerala"], ["RJ", "Rajasthan"], ["PB", "Punjab"], ["HR", "Haryana"],
  ["MP", "Madhya Pradesh"], ["AP", "Andhra Pradesh"], ["OR", "Odisha"], ["AS", "Assam"],
];

function signupPrefill(): Record<string, string> {
  try {
    const d = JSON.parse(sessionStorage.getItem("kw.signup") || "{}");
    const parts = String(d.name ?? "").trim().split(/\s+/);
    return {
      first_name: parts[0] ?? "", last_name: parts.slice(1).join(" ") || (parts[0] ?? ""),
      email: String(d.email ?? ""), mobile: String(d.phone ?? "").replace(/\D/g, "").slice(-10),
      pan: String(d.pan ?? "").toUpperCase(),
    };
  } catch { return {}; }
}

function StageActions({ primary, onClick, disabled, onBack }: {
  primary: string; onClick: () => void; disabled?: boolean; onBack?: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "100%", marginTop: 4 }}>
      <Button size="lg" style={{ width: "100%" }} disabled={disabled} onClick={onClick}>{primary}</Button>
      {onBack ? <button type="button" onClick={onBack} style={{ background: "none", border: "none", fontSize: 12.5, color: "var(--muted)", padding: "4px 10px" }}>← Back</button> : null}
    </div>
  );
}

/**
 * One continuous, multi-stage signup flow: account → KYC → checks → BSE UCC
 * (with ELOG) → SIP mandate. No tab bar; stages advance with Back/Continue.
 * All BSE writes happen server-side via the httpOnly cookie session.
 */
export default function SignupFlow({
  onDone, onSignIn, initialStage = 0,
}: {
  onDone?: () => void; onSignIn?: () => void; initialStage?: number;
}) {
  const [stage, setStage] = useState(initialStage);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<any>(null);
  const [checks, setChecks] = useState<StpCheck[]>([]);
  const [uccResult, setUccResult] = useState<any>(null);
  const [mandateResult, setMandateResult] = useState<any>(null);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  // stage 0 — account
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [pan, setPan] = useState("");
  const [consent, setConsent] = useState(false);

  // stage 1 — KYC
  const prefill = signupPrefill();
  const [d, setD] = useState<Record<string, string>>({
    ...prefill, first_name: prefill.first_name ?? "", last_name: prefill.last_name ?? "",
    dob: "", gender: "M", tax_status: "01", occupation_code: "02", holding_nature: "SI",
    client_type: "P", pan: prefill.pan ?? "", pan_exempt: "N",
    account_type: "SB", account_no: "", ifsc: "", div_pay_mode: "04",
    address_1: "", city: "", state_code: "MH", pincode: "", country: "INDIA",
    email: prefill.email ?? "", mobile: prefill.mobile ?? "", communication_mode: "E", kyc_type: "K",
    paperless_flag: "Z", nomination_opt: "Y", nomination_auth_mode: "O",
    nominee_1_name: "", nominee_1_relationship: "", nominee_1_percent: "100", nominee_1_pan: "",
    nominee_1_minor_flag: "N", nominee_1_dob: "", nominee_1_guardian: "",
  });
  const set = (key: string, val: string) => setD((prev) => ({ ...prev, [key]: val }));

  const [mandate, setMandate] = useState({
    mandate_type: "X", amount: "50000", start_date: new Date().toISOString().slice(0, 10),
    end_date: `${new Date().getFullYear() + 10}-12-31`,
  });

  const refresh = () => stpStatus().then((s) => {
    setStatus(s);
    if (s?.onboarding?.stage === "onboarded" && stage >= 2) setStage(5);
  }).catch(() => undefined);

  useEffect(() => { if (stage > 0) refresh(); }, [stage]);

  useEffect(() => {
    const saved = status?.onboarding?.details;
    if (saved) setD((prev) => ({ ...prev, ...Object.fromEntries(Object.entries(saved).map(([k, v]) => [k, String(v ?? "")])) }));
    if (status?.client?.pan && !d.pan) set("pan", status.client.pan);
  }, [status?.onboarding?.details]);

  const accountOk = name.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    && phone.replace(/\D/g, "").length >= 10 && PAN_RE.test(pan.trim().toUpperCase()) && consent;

  async function createAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!accountOk) return;
    setBusy(true); setError(null);
    try {
      const payload = {
        name: name.trim(), email: email.trim(),
        phone: phone.replace(/\D/g, ""), pan: pan.trim().toUpperCase(),
      };
      const r = await signup(payload);
      try { sessionStorage.setItem("kw.signup", JSON.stringify(payload)); } catch { /* ignore */ }
      setD((prev) => ({
        ...prev, first_name: payload.name.split(/\s+/)[0] ?? "",
        last_name: payload.name.split(/\s+/).slice(1).join(" ") || (payload.name.split(/\s+/)[0] ?? ""),
        email: payload.email, mobile: payload.phone.slice(-10), pan: payload.pan,
      }));
      setPendingEmail(payload.email);
      setOtpCode("");
      setOtpSent(false);
      if (r.requires_email_confirmation) {
        try { await emailOtpStart(payload.email); setOtpSent(true); }
        catch (e) { setError(e instanceof Error ? e.message : "Could not send the code. Use Resend code to try again."); }
        setStage(1);
        return;
      }
      setStage(2);
      void refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create your account.");
    } finally { setBusy(false); }
  }

  async function resendOtp() {
    if (!pendingEmail) return;
    setOtpBusy(true); setError(null);
    try { await emailOtpStart(pendingEmail); setOtpSent(true); setError(null); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not send the code."); }
    finally { setOtpBusy(false); }
  }

  async function confirmEmail() {
    setOtpBusy(true); setError(null);
    try {
      await emailOtpVerify(pendingEmail, otpCode);
      setStage(2);
      void refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not confirm your email."); }
    finally { setOtpBusy(false); }
  }

  async function saveKyc() {
    setBusy(true); setError(null);
    try {
      const r = await stpSaveKyc(d);
      setChecks(r.checks ?? []);
      setStage(3);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save details."); }
    finally { setBusy(false); }
  }

  async function createUcc() {
    setBusy(true); setError(null);
    try {
      const r = await stpCreateUcc();
      setUccResult(r);
      if (r?.checks) setChecks(r.checks);
      if (r?.ok) refresh();
      else setError(r?.error ?? r?.remarks ?? "BSE could not create the UCC.");
    } catch (e) { setError(e instanceof Error ? e.message : "UCC submission failed."); }
    finally { setBusy(false); }
  }

  async function openElog() {
    setBusy(true); setError(null);
    try {
      const r = await stpAuthLink();
      if (r.url) window.open(r.url, "_blank", "noopener,noreferrer");
      else setError(r.error ?? "Could not open BSE authorisation.");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not open BSE authorisation."); }
    finally { setBusy(false); }
  }

  async function registerMandate() {
    setBusy(true); setError(null);
    try {
      const r = await stpRegisterMandate({
        ...mandate, amount: Number(mandate.amount),
        account_no: d.account_no, account_type: d.account_type, ifsc_code: d.ifsc,
      });
      setMandateResult(r);
      if (r.ok) refresh();
      else setError(r.error ?? "BSE could not register the mandate.");
    } catch (e) { setError(e instanceof Error ? e.message : "Mandate registration failed."); }
    finally { setBusy(false); }
  }

  const stageStatus = status?.onboarding?.stage;
  const failed = checks.some((c) => c.status === "fail");
  const reviewed = checks.filter((c) => c.status === "review");
  const today = new Date().toISOString().slice(0, 10);
  const pct = Math.round((stage / (STAGES.length - 1)) * 100);

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", minHeight: "100vh", position: "relative" }} className="kw-login">
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 3, background: "var(--paper-2)", zIndex: 20 }}>
        <div style={{ height: "100%", width: `${pct}%`, background: "var(--ink)", transition: "width .3s var(--ease)" }} />
      </div>
      <style>{`
        @media (max-width:1200px){
          .kw-login{grid-template-columns:1fr !important;background:transparent !important;}
          .kw-login-brand{display:none !important;}
          .kw-login-logo{display:flex !important;}
          .kw-login-form{background:transparent !important;}
        }
      `}</style>

      {/* brand + vertical stage progress */}
      <div className="kw-login-brand" style={{
        position: "relative", overflow: "hidden", padding: "36px",
        background: "var(--paper)",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(23,26,23,.07) 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
        <div style={{ position: "relative" }}><Logo height={36} /></div>
        <div style={{ position: "relative", marginTop: "auto", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
          <div style={{ flex: 1, minWidth: 0, maxWidth: 380 }}>
            <h1 style={{ fontSize: "clamp(24px, 2.4vw, 30px)", fontWeight: 500, letterSpacing: "-0.028em", lineHeight: 1.22 }}>
              Your money, goals<br />and plan — in one<br />calm place<span style={{ color: "var(--red)" }}>.</span>
            </h1>
            <p style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 14, lineHeight: 1.65, maxWidth: "38ch" }}>
              One flow from account to BSE UCC and SIP mandate — with your adviser in the loop.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 4, flexShrink: 0 }}>
            {STAGES.map((label, i) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 12, fontWeight: i === stage ? 500 : 400, color: i === stage ? "var(--ink)" : "var(--muted)" }}>
                <span style={{
                  width: 9, height: 9, borderRadius: 99, flexShrink: 0,
                  background: i < stage ? "var(--ink)" : i === stage ? "var(--lime-bright)" : "rgba(23,26,23,.2)",
                  border: i === stage ? "1.5px solid var(--ink)" : "none",
                }} />
                <span className="num" style={{ fontSize: 11, opacity: .7 }}>0{i + 1}</span>
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* active stage */}
      <div className="kw-login-form" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", padding: "72px 28px 48px", background: "var(--card)" }}>
        <div style={{ width: "100%", maxWidth: stage === 2 ? 520 : 420, display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="kw-login-logo" style={{ display: "none", justifyContent: "center" }}><Logo height={37.5} /></div>

          {error ? <p role="alert" style={{ fontSize: 13, color: "var(--red)", textAlign: "center" }}>{error}</p> : null}

          {/* 0 · Account */}
          {stage === 0 && (
            <form onSubmit={createAccount} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <h2 style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em", textAlign: "center" }}>Create your account</h2>
              <Field label="Full name"><Input placeholder="As on your PAN" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required /></Field>
              <Field label="Email"><Input type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
              <Field label="Mobile number"><Input type="tel" inputMode="numeric" placeholder="10-digit mobile" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d+\s-]/g, ""))} required /></Field>
              <Field label="PAN"><Input placeholder="ABCDE1234F" maxLength={10} value={pan} onChange={(e) => setPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} required /></Field>
              <label style={{ display: "flex", alignItems: "flex-start", gap: 9, fontSize: 12, color: "var(--muted)", lineHeight: 1.55, cursor: "pointer" }}>
                <Checkbox checked={consent} onChange={setConsent} label="I agree" />
                <span>I consent to KaliWealth (AMFI-registered MFD, ARN-301185) creating my account and contacting me about my plan. Mutual fund investments are subject to market risks.</span>
              </label>
              <Button size="lg" type="submit" style={{ width: "100%" }} disabled={!accountOk || busy}>
                {busy ? "Creating account…" : "Continue to KYC →"}
              </Button>
              <p style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "center" }}>
                Already have an account?{" "}
                <button type="button" onClick={onSignIn} style={{ background: "none", border: "none", fontSize: 12.5, fontWeight: 500, color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>Sign in</button>
              </p>
            </form>
          )}

          {/* 1 · KYC details */}
          {stage === 1 && (
            <Card>
              <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: "-0.015em", textAlign: "center" }}>Confirm your email</div>
              <p style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 8, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {otpSent ? "8-digit code sent to" : "We'll send an 8-digit code to"} <span style={{ color: "var(--ink)" }}>{pendingEmail || email}</span>
              </p>
              <div style={{ maxWidth: 320, margin: "20px auto 0" }}>
                <Field label="Confirmation code">
                  <Input inputMode="numeric" autoComplete="one-time-code" placeholder="8-digit code" maxLength={8}
                    value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 8))} />
                </Field>
              </div>
            </Card>
          )}

          {stage === 1 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10, width: "100%" }}>
              <StageActions primary={otpBusy ? "Sending…" : otpSent ? "Confirm & continue →" : "Send code"}
                onClick={() => (otpSent ? confirmEmail() : resendOtp())}
                disabled={otpBusy || (otpSent && otpCode.length < 6)} onBack={() => setStage(0)} />
              {otpSent && (
                <p style={{ fontSize: 12.5, color: "var(--muted)", textAlign: "center" }}>
                  Didn't get it?{" "}
                  <button type="button" disabled={otpBusy} onClick={() => void resendOtp()}
                    style={{ background: "none", border: "none", fontSize: 12.5, fontWeight: 500, color: "var(--ink)", textDecoration: "underline", textUnderlineOffset: 3 }}>
                    Resend code
                  </button>
                </p>
              )}
            </div>
          )}

          {stage === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <Card>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
                  <Field label="First name"><Input value={d.first_name} onChange={(e) => set("first_name", e.target.value)} /></Field>
                  <Field label="Last name"><Input value={d.last_name} onChange={(e) => set("last_name", e.target.value)} /></Field>
                  <Field label="PAN"><Input value={d.pan} maxLength={10} onChange={(e) => set("pan", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} /></Field>
                  <Field label="Date of birth (DD/MM/YYYY)"><Input placeholder="01/01/1990" value={d.dob} onChange={(e) => set("dob", e.target.value)} /></Field>
                  <Field label="Gender"><Select value={d.gender} onChange={(e) => set("gender", e.target.value)}>
                    <option value="M">Male</option><option value="F">Female</option><option value="O">Other</option>
                  </Select></Field>
                  <Field label="Tax status"><Select value={d.tax_status} onChange={(e) => set("tax_status", e.target.value)}>
                    <option value="01">Individual</option><option value="02">Minor</option>
                  </Select></Field>
                  <Field label="Occupation"><Select value={d.occupation_code} onChange={(e) => set("occupation_code", e.target.value)}>
                    {OCCUPATIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </Select></Field>
                </div>
              </Card>
              <Card>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>Contact & address</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
                  <Field label="Email"><Input type="email" value={d.email} onChange={(e) => set("email", e.target.value)} /></Field>
                  <Field label="Mobile (10 digits)"><Input inputMode="numeric" value={d.mobile} onChange={(e) => set("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))} /></Field>
                  <Field label="Address line 1"><Input value={d.address_1} onChange={(e) => set("address_1", e.target.value)} /></Field>
                  <Field label="City"><Input value={d.city} onChange={(e) => set("city", e.target.value)} /></Field>
                  <Field label="State"><Select value={d.state_code} onChange={(e) => set("state_code", e.target.value)}>
                    {STATES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </Select></Field>
                  <Field label="PIN code"><Input inputMode="numeric" maxLength={6} value={d.pincode} onChange={(e) => set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))} /></Field>
                </div>
              </Card>
              <Card>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>Bank account for UCC & SIP mandate</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
                  <Field label="Account type"><Select value={d.account_type} onChange={(e) => set("account_type", e.target.value)}>
                    <option value="SB">Savings</option><option value="CB">Current</option><option value="NE">NEFT</option><option value="NO">NOSTRO</option>
                  </Select></Field>
                  <Field label="Account number"><Input inputMode="numeric" value={d.account_no} onChange={(e) => set("account_no", e.target.value.replace(/\D/g, "").slice(0, 18))} /></Field>
                  <Field label="IFSC"><Input value={d.ifsc} maxLength={11} onChange={(e) => set("ifsc", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} /></Field>
                  <Field label="Dividend pay mode"><Select value={d.div_pay_mode} onChange={(e) => set("div_pay_mode", e.target.value)}>
                    <option value="01">Cheque</option><option value="02">Direct Credit</option><option value="03">ECS</option><option value="04">NEFT</option><option value="05">RTGS</option>
                  </Select></Field>
                </div>
              </Card>
              <Card>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>KYC & nomination</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
                  <Field label="KYC type"><Select value={d.kyc_type} onChange={(e) => set("kyc_type", e.target.value)}>
                    <option value="K">KRA</option><option value="C">CKYC</option><option value="E">Aadhaar eKYC</option>
                  </Select></Field>
                  <Field label="Nomination"><Select value={d.nomination_opt} onChange={(e) => set("nomination_opt", e.target.value)}>
                    <option value="Y">Yes (required for physical folio)</option><option value="N">No — advisor review</option>
                  </Select></Field>
                  <Field label="Nominee name"><Input value={d.nominee_1_name} onChange={(e) => set("nominee_1_name", e.target.value)} /></Field>
                  <Field label="Relationship"><Input value={d.nominee_1_relationship} onChange={(e) => set("nominee_1_relationship", e.target.value)} /></Field>
                  <Field label="Share %"><Input inputMode="numeric" value={d.nominee_1_percent} onChange={(e) => set("nominee_1_percent", e.target.value.replace(/\D/g, ""))} /></Field>
                  <Field label="Nominee PAN"><Input maxLength={10} value={d.nominee_1_pan} onChange={(e) => set("nominee_1_pan", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ""))} /></Field>
                </div>
              </Card>
              <StageActions primary={busy ? "Checking…" : "Run checks →"} onClick={() => void saveKyc()} disabled={busy} onBack={() => setStage(0)} />
            </div>
          )}

          {/* 2 · Verification */}
          {stage === 3 && (
            <Card>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 14 }}>Additional checks before BSE UCC creation</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {checks.map((c) => (
                  <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, border: "1px solid var(--line)", borderRadius: 6, padding: "11px 14px" }}>
                    <span style={{ flex: 1 }}>
                      <span style={{ fontSize: 13, fontWeight: 500 }}>{c.label}</span>
                      <span style={{ display: "block", fontSize: 12, color: "var(--muted)", marginTop: 2 }}>{c.detail}</span>
                    </span>
                    <Badge tone={c.status === "pass" ? "lime" : c.status === "fail" ? "red" : "amber"}>
                      {c.status === "pass" ? "Passed" : c.status === "fail" ? "Needs fix" : "Advisor review"}
                    </Badge>
                  </div>
                ))}
                {!checks.length && <p style={{ fontSize: 13, color: "var(--muted)" }}>Save your KYC details to run the checks.</p>}
              </div>
              {reviewed.length > 0 && (
                <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 12 }}>
                  Items flagged for advisor review are recorded on your file; clean individual cases proceed straight through BSE's own checks.
                </p>
              )}
              <StageActions primary="Continue to BSE UCC →" onClick={() => setStage(4)} disabled={busy || failed || !checks.length} onBack={() => setStage(2)} />
            </Card>
          )}

          {/* 3 · BSE UCC + ELOG */}
          {stage === 4 && (
            <Card>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>BSE UCC & Client Authorisation</div>
              <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65 }}>
                We create your UCC on BSE StAR MF after the checks pass, then BSE emails you a Client Authorisation (ELOG) link to complete.
              </p>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: "100%", marginTop: 18 }}>
                <Button size="lg" style={{ width: "100%" }} disabled={busy} onClick={() => void createUcc()}>
                  {busy ? "Submitting…" : status?.onboarding?.bse_client_code ? "Re-submit UCC" : "Create BSE UCC"}
                </Button>
                <Button variant="secondary" style={{ width: "100%" }} disabled={busy || stageStatus !== "client_auth"} onClick={() => void openElog()}>Open BSE authorisation ↗</Button>
                <button type="button" disabled={busy} onClick={refresh} style={{ background: "none", border: "none", fontSize: 12.5, color: "var(--muted)", padding: "4px 10px" }}>Refresh status</button>
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18 }}>
                <Badge tone={stageStatus === "onboarded" ? "lime" : "neutral"}>Stage: {stageStatus ?? "not started"}</Badge>
                {status?.onboarding?.bse_client_code && <Badge tone="lime">UCC {status.onboarding.bse_client_code}</Badge>}
              </div>
              {(status?.onboarding?.ucc_remarks || uccResult?.remarks || status?.onboarding?.last_error) && (
                <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 14, lineHeight: 1.6 }}>
                  BSE: {status?.onboarding?.ucc_remarks || uccResult?.remarks || status?.onboarding?.last_error}
                </p>
              )}
              <StageActions primary="Continue to mandate →" onClick={() => setStage(5)} disabled={stageStatus !== "onboarded"} onBack={() => setStage(3)} />
            </Card>
          )}

          {/* 4 · Mandate */}
          {stage === 5 && (
            <Card>
              <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>Register SIP mandate on BSE</div>
              <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65 }}>
                A mandate lets future SIPs debit without re-authentication each month. BSE and your bank approve the UMRN before any SIP is placed.
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginTop: 18 }}>
                <Field label="Mandate type"><Select value={mandate.mandate_type} onChange={(e) => setMandate((p) => ({ ...p, mandate_type: e.target.value }))}>
                  <option value="X">XSIP (X)</option><option value="I">ISIP (I)</option><option value="N">Net banking (N)</option>
                </Select></Field>
                <Field label="Per-debit cap (₹)"><Input type="number" min={1} value={mandate.amount} onChange={(e) => setMandate((p) => ({ ...p, amount: e.target.value }))} /></Field>
                <Field label="Start date"><Input type="date" min={today} value={mandate.start_date} onChange={(e) => setMandate((p) => ({ ...p, start_date: e.target.value }))} /></Field>
                <Field label="End date"><Input type="date" value={mandate.end_date} onChange={(e) => setMandate((p) => ({ ...p, end_date: e.target.value }))} /></Field>
                <Field label="Bank account"><Input value={d.account_no} disabled /></Field>
                <Field label="IFSC"><Input value={d.ifsc} disabled /></Field>
              </div>
              {stageStatus !== "onboarded" && <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 12 }}>Complete BSE UCC and Client Authorisation first.</p>}
              {(status?.mandates ?? []).map((m: any) => (
                <div key={m.mandate_id} style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 14, padding: "10px 14px", border: "1px solid var(--line)", borderRadius: 6 }}>
                  <span style={{ flex: 1, fontSize: 12.5 }}>Mandate {m.mandate_id} · {m.mandate_type}</span>
                  <Badge tone={m.status === "APPROVED" ? "lime" : "neutral"}>{m.status}</Badge>
                </div>
              ))}
              {mandateResult?.mandate_id && (
                <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 12 }}>Registered mandate {mandateResult.mandate_id}. Bank approval usually takes a few working days.</p>
              )}
              <StageActions primary={busy ? "Registering…" : "Register mandate on BSE"} onClick={() => void registerMandate()}
                disabled={busy || stageStatus !== "onboarded"} onBack={() => setStage(4)} />
              <div style={{ textAlign: "center" }}>
                <button type="button" onClick={onDone} style={{ background: "none", border: "none", fontSize: 12.5, color: "var(--muted)", padding: "4px 10px" }}>Finish to dashboard →</button>
              </div>
              <div style={{ marginTop: 16 }}>
                <InfoBanner>UCC and mandate creation happen on BSE StAR MF; KaliWealth never stores your bank credentials or places a SIP before your mandate is approved.</InfoBanner>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
