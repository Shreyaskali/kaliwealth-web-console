import { useEffect, useState } from "react";
import {
  Badge, Button, Card, Field, Icon, InfoBanner, Input, PageHeader, PanelHead, Select,
} from "../components";
import { stpAuthLink, stpCreateUcc, stpRegisterMandate, stpSaveKyc, stpStatus, type StpCheck } from "../lib/api";

const STEPS = ["KYC details", "Verification", "BSE UCC & auth", "SIP mandate"];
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

export default function StpWizard({ onDone }: { onDone?: () => void }) {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<any>(null);
  const [checks, setChecks] = useState<StpCheck[]>([]);
  const [uccResult, setUccResult] = useState<any>(null);
  const [mandateResult, setMandateResult] = useState<any>(null);
  const [d, setD] = useState<Record<string, string>>(() => {
    const p = signupPrefill();
    return {
      ...p, first_name: p.first_name ?? "", last_name: p.last_name ?? "",
      dob: "", gender: "M", tax_status: "01", occupation_code: "02", holding_nature: "SI",
      client_type: "P", pan: p.pan ?? "", pan_exempt: "N",
      account_type: "SB", account_no: "", ifsc: "", div_pay_mode: "04",
      address_1: "", city: "", state_code: "MH", pincode: "", country: "INDIA",
      email: p.email ?? "", mobile: p.mobile ?? "", communication_mode: "E", kyc_type: "K",
      paperless_flag: "Z", nomination_opt: "Y", nomination_auth_mode: "O",
      nominee_1_name: "", nominee_1_relationship: "", nominee_1_percent: "100", nominee_1_pan: "",
      nominee_1_minor_flag: "N", nominee_1_dob: "", nominee_1_guardian: "",
    };
  });
  const [mandate, setMandate] = useState({
    mandate_type: "X", amount: "50000", start_date: new Date().toISOString().slice(0, 10),
    end_date: `${new Date().getFullYear() + 10}-12-31`,
  });

  const set = (key: string, val: string) => setD((prev) => ({ ...prev, [key]: val }));
  const refresh = () => stpStatus().then((s) => {
    setStatus(s);
    if (s?.onboarding?.stage === "onboarded") setStep(3);
  }).catch(() => undefined);

  useEffect(() => { refresh(); }, []);
  useEffect(() => {
    const saved = status?.onboarding?.details;
    if (saved) setD((prev) => ({ ...prev, ...Object.fromEntries(Object.entries(saved).map(([k, v]) => [k, String(v ?? "")])) }));
    if (status?.client?.pan && !d.pan) set("pan", status.client.pan);
  }, [status?.onboarding?.details]);

  async function saveKyc() {
    setBusy(true); setError(null);
    try {
      const r = await stpSaveKyc(d);
      setChecks(r.checks ?? []);
      setStep(1);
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

  const stage = status?.onboarding?.stage;
  const failed = checks.some((c) => c.status === "fail");
  const reviewed = checks.filter((c) => c.status === "review");
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div>
      <PageHeader title="BSE setup" actions={<Button variant="secondary" size="sm" onClick={onDone}>Back to dashboard</Button>} />

      {/* step rail */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {STEPS.map((label, i) => (
          <button key={label} type="button" onClick={() => setStep(i)} style={{
            display: "inline-flex", alignItems: "center", gap: 8, padding: "7px 13px", borderRadius: 8,
            border: `1px solid ${step === i ? "var(--ink)" : "var(--line-2)"}`,
            background: step === i ? "var(--ink)" : "var(--card)",
            color: step === i ? "var(--paper)" : "var(--muted)", fontSize: 12.5, fontWeight: 500,
          }}>
            <span className="num" style={{ fontSize: 11, opacity: .7 }}>0{i + 1}</span>{label}
          </button>
        ))}
      </div>

      {error ? <Card style={{ marginBottom: 16, borderColor: "#f0c9c2" }}><p role="alert" style={{ fontSize: 13, color: "var(--red)" }}>{error}</p></Card> : null}

      {step === 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Card>
            <PanelHead title="Identity & PAN" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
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
            <PanelHead title="Contact & address" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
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
            <PanelHead title="Bank account for UCC & SIP mandate" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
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
            <PanelHead title="KYC & nomination" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 }}>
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

          <div><Button size="lg" disabled={busy} onClick={() => void saveKyc()}>{busy ? "Checking…" : "Save & run checks →"}</Button></div>
        </div>
      )}

      {step === 1 && (
        <Card>
          <PanelHead title="Additional checks before BSE UCC creation" />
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
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <Button variant="secondary" onClick={() => setStep(0)}>Edit details</Button>
            <Button disabled={busy || failed || !checks.length} onClick={() => setStep(2)}>Continue to BSE UCC →</Button>
          </div>
          {reviewed.length > 0 && (
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 12 }}>
              Items flagged for advisor review are recorded on your onboarding file; clean individual cases proceed straight through BSE's own checks.
            </p>
          )}
        </Card>
      )}

      {step === 2 && (
        <Card>
          <PanelHead title="BSE UCC & Client Authorisation" />
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65 }}>
            We create your UCC on BSE StAR MF after passing the checks above, then BSE emails you a Client Authorisation (ELOG) link to complete.
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
            <Button disabled={busy} onClick={() => void createUcc()}>
              {busy ? "Submitting…" : status?.onboarding?.bse_client_code ? "Re-submit UCC" : "Create BSE UCC"}
            </Button>
            <Button variant="secondary" disabled={busy || stage !== "client_auth"} onClick={() => void openElog()}>Open BSE authorisation ↗</Button>
            <Button variant="secondary" disabled={busy} onClick={refresh}>Refresh status</Button>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 18 }}>
            <Badge tone={status?.onboarding?.stage === "onboarded" ? "lime" : "neutral"}>
              Stage: {status?.onboarding?.stage ?? "not started"}
            </Badge>
            {status?.onboarding?.bse_client_code && <Badge tone="lime">UCC {status.onboarding.bse_client_code}</Badge>}
          </div>
          {(status?.onboarding?.ucc_remarks || uccResult?.remarks || status?.onboarding?.last_error) && (
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 14, lineHeight: 1.6 }}>
              BSE: {status?.onboarding?.ucc_remarks || uccResult?.remarks || status?.onboarding?.last_error}
            </p>
          )}
          {stage === "onboarded" && (
            <div style={{ marginTop: 18 }}><Button onClick={() => setStep(3)}>Continue to SIP mandate →</Button></div>
          )}
        </Card>
      )}

      {step === 3 && (
        <Card>
          <PanelHead title="Register SIP mandate on BSE" />
          <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.65 }}>
            A mandate lets future SIPs debit without re-authentication each month. BSE and your bank approve the UMRN before any SIP is placed.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginTop: 18 }}>
            <Field label="Mandate type"><Select value={mandate.mandate_type} onChange={(e) => setMandate((p) => ({ ...p, mandate_type: e.target.value }))}>
              <option value="X">XSIP (X)</option><option value="I">ISIP (I)</option><option value="N">Net banking (N)</option>
            </Select></Field>
            <Field label="Per-debit cap (₹)"><Input type="number" min={1} value={mandate.amount} onChange={(e) => setMandate((p) => ({ ...p, amount: e.target.value }))} /></Field>
            <Field label="Start date"><Input type="date" min={today} value={mandate.start_date} onChange={(e) => setMandate((p) => ({ ...p, start_date: e.target.value }))} /></Field>
            <Field label="End date"><Input type="date" value={mandate.end_date} onChange={(e) => setMandate((p) => ({ ...p, end_date: e.target.value }))} /></Field>
            <Field label="Bank account"><Input value={d.account_no} disabled /></Field>
            <Field label="IFSC"><Input value={d.ifsc} disabled /></Field>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
            <Button disabled={busy || stage !== "onboarded"} onClick={() => void registerMandate()}>
              {busy ? "Registering…" : "Register mandate on BSE"}
            </Button>
            <Button variant="secondary" onClick={onDone}>Finish</Button>
          </div>
          {stage !== "onboarded" && <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 12 }}>Complete BSE UCC and Client Authorisation first.</p>}
          {(status?.mandates ?? []).map((m: any) => (
            <div key={m.mandate_id} style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 14, padding: "10px 14px", border: "1px solid var(--line)", borderRadius: 6 }}>
              <span style={{ display: "flex" }}>{Icon.checkCircle({ size: 15 })}</span>
              <span style={{ flex: 1, fontSize: 12.5 }}>Mandate {m.mandate_id} · {m.mandate_type}</span>
              <Badge tone={m.status === "APPROVED" ? "lime" : "neutral"}>{m.status}</Badge>
            </div>
          ))}
          {mandateResult?.mandate_id && (
            <p style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 12 }}>Registered mandate {mandateResult.mandate_id}. Bank approval usually takes a few working days.</p>
          )}
          <div style={{ marginTop: 20 }}>
            <InfoBanner>UCC and mandate creation happen on BSE StAR MF; KaliWealth never stores your bank credentials or places a SIP before your mandate is approved.</InfoBanner>
          </div>
        </Card>
      )}
    </div>
  );
}
