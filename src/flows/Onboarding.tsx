import { useEffect, useState } from "react";
import {
  Badge, Button, Card, Checkbox, Field, Gauge, Icon, Input, LineChart, LogoMark,
  Logo, Progress, Select,
} from "../components";
import { fetchHealth, fetchQuiz, hasSessionHint, otpStart, otpVerify, submitOnboarding, uploadDocument, type QuizQuestion } from "../lib/api";

function readSignup(): { name: string; email: string; phone: string } {
  try {
    const raw = sessionStorage.getItem("kw.signup");
    if (!raw) return { name: "", email: "", phone: "" };
    const d = JSON.parse(raw) as any;
    return {
      name: String(d.name ?? ""),
      email: String(d.email ?? ""),
      phone: String(d.phone ?? "").replace(/\D/g, "").slice(-10),
    };
  } catch { return { name: "", email: "", phone: "" }; }
}

/**
 * Onboarding flow mockup (guided shell, KaliWealth content).
 * Rail + % done + auto-advance radio cards + computed preview interstitial
 * + mid-funnel login gate + archetype quiz (app QUESTIONS, abridged) + result.
 * No backend: answers live in component state; OTP submit is inert.
 */

const RAIL = ["About you", "Investing style", "Portfolio health"];
const PCT = [10, 15, 20, 30, 55, 65, 75, 90, 100];

type Opt = { id: string; label: string };

function RadioCards({ options, value, onSelect }: { options: Opt[]; value: string | null; onSelect: (id: string) => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 28 }}>
      {options.map((o) => {
        const selected = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onSelect(o.id)}
            aria-pressed={selected}
            style={{
              display: "flex", alignItems: "center", gap: 14, textAlign: "left",
              padding: "18px 20px", borderRadius: 16, cursor: "pointer",
              background: selected ? "var(--lime-tint)" : "var(--card)",
              border: `1px solid ${selected ? "var(--ink)" : "var(--line-2)"}`,
              boxShadow: "0 8px 24px -14px rgba(23,26,23,.18)",
              transition: "border-color .18s, background .18s",
            }}
          >
            <span style={{
              width: 22, height: 22, borderRadius: "50%", flexShrink: 0,
              border: `2px solid ${selected ? "var(--ink)" : "var(--line-2)"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {selected && <span style={{ width: 11, height: 11, borderRadius: "50%", background: "var(--ink)" }} />}
            </span>
            <span style={{ fontSize: 15, fontWeight: 500 }}>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

const AGE_OPTS: Opt[] = [
  { id: "u30", label: "Below 30" },
  { id: "30s", label: "30 – 40" },
  { id: "40s", label: "40 – 50" },
  { id: "50p", label: "Above 50" },
];
const WEALTH_OPTS: Opt[] = [
  { id: "w1", label: "Below ₹15 Lakhs" },
  { id: "w2", label: "₹15 – 25 Lakhs" },
  { id: "w3", label: "₹25 Lakhs – 1 Crore" },
  { id: "w4", label: "₹1 – 5 Crores" },
  { id: "w5", label: "₹5 Crores or more" },
];
const QUIZ: { q: string; options: Opt[] }[] = [
  {
    q: "When you plan a holiday, you usually…",
    options: [
      { id: "a", label: "Research thoroughly and book everything months in advance" },
      { id: "b", label: "Have a rough plan but keep a few days flexible" },
      { id: "c", label: "Go where friends or family suggest" },
      { id: "d", label: "Stick to places you already know are reliable" },
    ],
  },
  {
    q: "An unexpected ₹10,000 lands in your account. Your first instinct?",
    options: [
      { id: "a", label: "Set it aside immediately — it will matter more later" },
      { id: "b", label: "Treat the family to something they have been wanting" },
      { id: "c", label: "Keep it accessible — you never quite know when you will need it" },
      { id: "d", label: "Assign it to a specific goal right away" },
    ],
  },
  {
    q: "If your investments fell 20% in a few months, you would…",
    options: [
      { id: "a", label: "Sell everything and wait for things to settle" },
      { id: "b", label: "Sell some and keep the rest" },
      { id: "c", label: "Hold — my plan is built for this" },
      { id: "d", label: "Buy more while prices are down" },
    ],
  },
];

const PREVIEW_TABS = ["Portfolio health", "F.I.R.E", "Your archetype"] as const;

function PreviewCard() {
  const [tab, setTab] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setTab((v) => (v + 1) % 3), 5200);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {/* segment bars */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }} role="tablist" aria-label="Preview">
        {PREVIEW_TABS.map((t, i) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === i}
            onClick={() => setTab(i)}
            style={{ flex: 1, background: "none", border: "none", padding: 0, cursor: "pointer" }}
          >
            <span style={{ display: "block", height: 4, borderRadius: 99, background: "var(--paper-2)", overflow: "hidden", marginBottom: 8 }}>
              {tab === i && (
                <span key={`${i}-${paused}`} style={{
                  display: "block", height: "100%", width: paused ? "100%" : undefined,
                  background: "var(--ink)", borderRadius: 99,
                  animation: paused ? undefined : "kwDwell 5.2s linear forwards",
                }} />
              )}
              {tab > i && <span style={{ display: "block", height: "100%", background: "var(--ink)", borderRadius: 99 }} />}
            </span>
            <span style={{ fontSize: 12, fontWeight: tab === i ? 500 : 500, color: tab === i ? "var(--ink)" : "var(--faint)" }}>{t}</span>
          </button>
        ))}
        <style>{`@keyframes kwDwell{from{width:0}to{width:100%}}`}</style>
      </div>

      <Card style={{ position: "relative", overflow: "hidden", padding: 26 }}>
        <div style={{
          position: "absolute", top: -70, right: -70, width: 230, height: 230, borderRadius: "50%",
          background: "radial-gradient(circle, rgba(205,224,161,.55), transparent 68%)", pointerEvents: "none",
        }} />
        {tab === 0 && (
          <div style={{ position: "relative" }}>
            <div style={{ fontSize: 15, fontWeight: 500 }}>Portfolio health</div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 8 }}>
              <Gauge value={72} label="Healthy" />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 14 }}>
              {[
                { label: "Diversification", v: 61, tone: "var(--amber-text)" },
                { label: "Returns", v: 78, tone: "var(--ink-2)" },
                { label: "Fund selection", v: 88, tone: "var(--ink-2)" },
                { label: "Cost drag", v: 25, tone: "var(--red)" },
              ].map((r) => (
                <div key={r.label} style={{ display: "grid", gridTemplateColumns: "140px 1fr 30px", gap: 12, alignItems: "center" }}>
                  <span style={{ fontSize: 13 }}>{r.label}</span>
                  <Progress value={r.v} />
                  <span className="num" style={{ textAlign: "right", fontSize: 13, fontWeight: 500, color: r.tone }}>{r.v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 1 && (
          <div style={{ position: "relative" }}>
            <div style={{ fontSize: 15, fontWeight: 500 }}>F.I.R.E</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>When work becomes optional</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 14, marginTop: 16 }}>
              <span className="num" style={{ fontSize: 46, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>2045</span>
              <Badge tone="lime">at age 44</Badge>
            </div>
            <p style={{ fontSize: 13.5, marginTop: 12 }}>You're <strong>24%</strong> of the way there</p>
            <div style={{ marginTop: 8 }}><Progress value={24} height={8} /></div>
            <div style={{ marginTop: 18 }}>
              <LineChart
                data={[
                  { label: "2026", value: 15 }, { label: "2031", value: 32 }, { label: "2036", value: 58 },
                  { label: "2041", value: 96 }, { label: "2045", value: 135 }, { label: "2046", value: 150 },
                ]}
                format={(v) => `₹${v} L`}
                annotations={[{ index: 4, label: "F.I.R.E · 2045" }]}
              />
            </div>
            <div style={{ display: "flex", gap: 18, fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
              <span>— Your investments</span>
              <span>- - Needed to stop working</span>
            </div>
          </div>
        )}

        {tab === 2 && (
          <div style={{ position: "relative" }}>
            <div style={{ fontSize: 15, fontWeight: 500 }}>Your archetype</div>
            <div style={{ fontSize: 40, fontWeight: 500, letterSpacing: "-0.028em", marginTop: 14 }}>
              Independent<span style={{ color: "var(--red)" }}>.</span>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14 }}>
              {["Research-first", "Calm in drawdowns", "Goal-led"].map((t) => (
                <Badge key={t} tone="lime">{t}</Badge>
              ))}
            </div>
            <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.65, marginTop: 16, maxWidth: "52ch" }}>
              You'd rather understand a decision than rush one. Your plan will show its working — and protect you from your own worst impulses.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}

export default function OnboardingFlow({ onDone }: { onDone?: () => void }) {
  const prefill = readSignup();
  const signedIn = hasSessionHint();
  const [step, setStep] = useState(0);
  const [age, setAge] = useState<string | null>(null);
  const [wealth, setWealth] = useState<string | null>(null);
  const [name, setName] = useState(prefill.name);
  const [phone, setPhone] = useState(prefill.phone);
  const [consent, setConsent] = useState(true);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    QUIZ.map((q) => ({ text: q.q, options: q.options.map((o) => ({ text: o.label })) }))
  );
  const [email, setEmail] = useState(prefill.email);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);
  const [gateBusy, setGateBusy] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [serverArchetype, setServerArchetype] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    fetchQuiz().then((qs) => { if (qs.length) setQuestions(qs); }).catch(() => undefined);
    fetchHealth().then((h) => setDemoMode(h.mode === "demo")).catch(() => undefined);
  }, []);
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [emi, setEmi] = useState("");
  const [goalType, setGoalType] = useState("retirement");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalYear, setGoalYear] = useState("2049");
  const [addedGoals, setAddedGoals] = useState<string[]>([]);
  const [docs, setDocs] = useState<Record<string, boolean>>({});

  const pct = PCT[Math.min(step, PCT.length - 1)];
  const railStep = step <= 3 ? 0 : step === 4 ? 1 : 2;

  function advance(pick: string) {
    if (step === 0) { setAge(pick); setTimeout(() => setStep(1), 220); }
    else if (step === 1) { setWealth(pick); setTimeout(() => setStep(2), 220); }
    else if (step === 4) {
      const optIdx = Number(pick);
      const next = [...quizAnswers];
      next[quizIdx] = Number.isInteger(optIdx) ? optIdx : 0;
      setQuizAnswers(next);
      if (quizIdx < questions.length - 1) { setQuizIdx(quizIdx + 1); }
      else setTimeout(() => setStep(5), 220);
    }
  }

  const phoneValid = phone.replace(/\D/g, "").length >= 10 && name.trim().length > 1 && email.trim().length > 3;
  const phoneE164 = `+91${phone.replace(/\D/g, "").slice(-10)}`;

  async function sendOtp() {
    setGateBusy(true); setGateError(null);
    try { await otpStart(phoneE164); setOtpSent(true); }
    catch (e) { setGateError(e instanceof Error ? e.message : "Could not send the code."); }
    finally { setGateBusy(false); }
  }
  async function verifyOtp() {
    setGateBusy(true); setGateError(null);
    try { await otpVerify(phoneE164, otpCode); setStep(4); }
    catch (e) { setGateError(e instanceof Error ? e.message : "That code doesn't match."); }
    finally { setGateBusy(false); }
  }
  async function submitAll() {
    setSubmitError(null);
    try {
      const r = await submitOnboarding({
        name: name.trim(), email: email.trim(), phone: phoneE164,
        quizAnswers,
        financials: {
          monthly_income: Number(income.replace(/[^0-9.]/g, "")) || 0,
          monthly_expenses: Number(expenses.replace(/[^0-9.]/g, "")) || 0,
          monthly_emi: Number(emi.replace(/[^0-9.]/g, "")) || 0,
        },
        goals: addedGoals.map((g) => {
          const m = g.match(/^(.+?) · \u20B9([0-9,]+) by (\d+)$/);
          return m ? { type: goalType, label: m[1], target_amount: Number(m[2].replace(/,/g, "")), target_year: Number(m[3]) } : { type: goalType, label: g, target_amount: 0, target_year: Number(goalYear) || 2049 };
        }),
      });
      setServerArchetype(r.archetype);
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Could not save right now.");
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "270px 1fr", minHeight: "100vh" }} className="kw-onb">
      <style>{`@media (max-width:1024px){.kw-onb{grid-template-columns:1fr !important;}.kw-onb-rail{display:none !important;}.kw-onb-logo{display:inline-flex !important;}}`}</style>

      {/* rail */}
      <aside className="kw-onb-rail" style={{
        borderRight: "1px solid var(--line)", padding: "26px 28px",
        display: "flex", flexDirection: "column", background: "rgba(255,255,255,.4)",
      }}>
        <Logo height={35} />
        <nav style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 14 }} aria-label="Onboarding progress">
          {RAIL.map((r, i) => (
            <div key={r} style={{ display: "flex", alignItems: "center", gap: 11, opacity: i <= railStep ? 1 : 0.55 }}>
              <span style={{
                width: 18, height: 18, borderRadius: "50%",
                border: `2px solid ${i <= railStep ? "var(--ink)" : "var(--line-2)"}`,
                background: i < railStep ? "var(--ink)" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {i < railStep && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--lime-bright)" }} />}
              </span>
              <span style={{ fontSize: 13.5, fontWeight: i === railStep ? 500 : 500, color: i === railStep ? "var(--ink)" : "var(--muted)" }}>{r}</span>
            </div>
          ))}
        </nav>
        <div style={{
          marginTop: "auto", border: "1px solid var(--line)", borderRadius: 12, padding: "13px 15px",
          display: "flex", gap: 10, background: "var(--card)",
        }}>
          <span style={{ color: "var(--muted)", display: "flex", marginTop: 1 }}>{Icon.checkCircle({ size: 15 })}</span>
          <p style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.55 }}>
            100% confidential. KaliWealth is an AMFI-registered Mutual Fund Distributor (ARN-301185). We earn distribution commission from AMCs, disclosed in scheme documents.
          </p>
        </div>
      </aside>

      {/* main */}
      <main style={{ padding: "26px clamp(24px,5vw,64px) 48px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, justifyContent: "flex-end", maxWidth: 720, margin: "0 auto" }}>
          <span className="kw-onb-logo" style={{ display: "none", marginRight: "auto" }}><Logo height={35} /></span>
          <div style={{ width: 170, height: 5, borderRadius: 99, background: "var(--paper-2)", overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${pct}%`, background: "var(--ink)", borderRadius: 99, transition: "width .5s cubic-bezier(.22,1,.36,1)" }} />
          </div>
          <span className="mono num" style={{ fontSize: 12, color: "var(--muted)" }}>{pct}% done</span>
        </div>

        <div style={{ maxWidth: 640, margin: "56px auto 0" }}>
          {step === 0 && (
            <>
              <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em" }}>How old are you?</h1>
              <p style={{ fontSize: 15, color: "var(--muted)", marginTop: 8 }}>Your age shapes how your plan invests.</p>
              <RadioCards options={AGE_OPTS} value={age} onSelect={advance} />
            </>
          )}

          {step === 1 && (
            <>
              <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em" }}>How much are your current investments?</h1>
              <p style={{ fontSize: 15, color: "var(--muted)", marginTop: 8 }}>Mutual funds, stocks, PMS and FD combined.</p>
              <RadioCards options={WEALTH_OPTS} value={wealth} onSelect={advance} />
            </>
          )}

          {step === 2 && (
            <>
              <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em" }}>Your Financial Plan in 10 mins</h1>
              <div style={{ marginTop: 26 }}>
                <PreviewCard />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 26 }}>
                <button type="button" aria-label="Back" onClick={() => setStep(1)} style={{
                  width: 46, height: 46, borderRadius: "50%", border: "1px solid var(--line-2)",
                  background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center",
                }}><span style={{ transform: "rotate(180deg)", display: "flex" }}>{Icon.arrowUpRight({ size: 17 })}</span></button>
                <Button size="lg" onClick={() => setStep(3)}>Let's Go</Button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em" }}>Your Financial Plan in 10 mins</h1>
              <p style={{ fontSize: 15, color: "var(--muted)", marginTop: 8 }}>
                {signedIn ? "Your account is ready — let's confirm a few details." : "Let's get you logged in."}
              </p>
              <Card style={{ marginTop: 26, padding: 26, position: "relative", overflow: "hidden" }}>
                <div style={{
                  position: "absolute", top: -60, right: -60, width: 200, height: 200, borderRadius: "50%",
                  background: "radial-gradient(circle, rgba(205,224,161,.5), transparent 68%)", pointerEvents: "none",
                }} />
                <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 18 }}>
                  <Field label="Your name *">
                    <Input placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} />
                  </Field>
                  <Field label="Email *">
                    <Input type="email" placeholder="you@example.com" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </Field>
                  <Field label="WhatsApp mobile number *">
                    <div style={{ display: "flex" }}>
                      <Select defaultValue="+91" style={{ width: 128, borderRadius: "8px 0 0 8px", borderRight: "none" }}>
                        <option value="+91">India +91</option>
                        <option value="+971">UAE +971</option>
                        <option value="+1">USA +1</option>
                        <option value="+44">UK +44</option>
                      </Select>
                      <Input
                        placeholder="98765 43210" inputMode="tel" value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        style={{ borderRadius: "0 8px 8px 0" }}
                      />
                    </div>
                  </Field>
                  <label style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13.5, cursor: "pointer" }}>
                    <Checkbox checked={consent} onChange={setConsent} label="WhatsApp updates" />
                    Get portfolio updates on WhatsApp
                  </label>
                  <p style={{ display: "flex", gap: 7, alignItems: "center", fontSize: 12.5, color: "var(--muted)" }}>
                    <span style={{ display: "flex" }}>{Icon.checkCircle({ size: 14 })}</span>
                    {signedIn ? "You're signed in. Your adviser will verify your PAN in due course." : "We'll text you a 6-digit verification code. No spam, ever."}
                  </p>
                  {!signedIn && otpSent && (
                    <Field label="Verification code *">
                      <Input inputMode="numeric" placeholder="123456" value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))} />
                    </Field>
                  )}
                  {gateError ? <p role="alert" style={{ fontSize: 13, color: "var(--red)" }}>{gateError}</p> : null}
                  {demoMode && otpSent ? <p style={{ fontSize: 12, color: "var(--faint)" }}>Demo code: 123456</p> : null}
                </div>
              </Card>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 22 }}>
                <button type="button" aria-label="Back" onClick={() => setStep(2)} style={{
                  width: 46, height: 46, borderRadius: "50%", border: "1px solid var(--line-2)",
                  background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center",
                }}><span style={{ transform: "rotate(180deg)", display: "flex" }}>{Icon.arrowUpRight({ size: 17 })}</span></button>
                {signedIn ? (
                  <Button size="lg" onClick={() => setStep(4)}>Continue to your plan</Button>
                ) : otpSent ? (
                  <Button size="lg" disabled={gateBusy || otpCode.length !== 6} onClick={() => void verifyOtp()}>{gateBusy ? "Verifying…" : "Verify code"}</Button>
                ) : (
                  <Button size="lg" disabled={!phoneValid || gateBusy} onClick={() => void sendOtp()}>{gateBusy ? "Sending…" : "Send OTP"}</Button>
                )}
              </div>

            </>
          )}

          {step === 4 && (
            <>
              <div className="eyebrow">Your investing style · Question {quizIdx + 1} of {questions.length}</div>
              <h1 style={{ fontSize: 28, fontWeight: 500, letterSpacing: "-0.025em", marginTop: 12, lineHeight: 1.3 }}>{questions[quizIdx]?.text ?? QUIZ[quizIdx]?.q}</h1>
              <RadioCards options={(questions[quizIdx]?.options ?? []).map((o, i) => ({ id: String(i), label: o.text }))} value={quizAnswers[quizIdx] != null ? String(quizAnswers[quizIdx]) : null} onSelect={advance} />
            </>
          )}

          {step === 5 && (
            <>
              <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em" }}>Your numbers</h1>
              <p style={{ fontSize: 15, color: "var(--muted)", marginTop: 8 }}>Income, expenses and EMIs — your plan sizes SIPs from what's left.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 28, maxWidth: 460 }}>
                <Field label="Monthly household income (₹) *">
                  <Input inputMode="numeric" placeholder="1,85,000" value={income} onChange={(e) => setIncome(e.target.value)} />
                </Field>
                <Field label="Monthly expenses (₹)">
                  <Input inputMode="numeric" placeholder="82,000" value={expenses} onChange={(e) => setExpenses(e.target.value)} />
                </Field>
                <Field label="Monthly EMI / loan outgo (₹)">
                  <Input inputMode="numeric" placeholder="24,000" value={emi} onChange={(e) => setEmi(e.target.value)} />
                </Field>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 30 }}>
                <button type="button" aria-label="Back" onClick={() => setStep(4)} style={{ width: 46, height: 46, borderRadius: "50%", border: "1px solid var(--line-2)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ transform: "rotate(180deg)", display: "flex" }}>{Icon.arrowUpRight({ size: 17 })}</span></button>
                <Button size="lg" disabled={!income.trim()} onClick={() => setStep(6)}>Continue</Button>
              </div>
            </>
          )}

          {step === 6 && (
            <>
              <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em" }}>What are you building toward?</h1>
              <p style={{ fontSize: 15, color: "var(--muted)", marginTop: 8 }}>Add one goal now — you can add more with the KaliWealth team.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 28, maxWidth: 460 }}>
                <Field label="Goal">
                  <Select value={goalType} onChange={(e) => setGoalType(e.target.value)}>
                    <option value="retirement">Retirement</option>
                    <option value="home">Home</option>
                    <option value="education">Education</option>
                    <option value="vehicle">Vehicle</option>
                    <option value="travel">Travel</option>
                    <option value="other">Other</option>
                  </Select>
                </Field>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 130px", gap: 14 }}>
                  <Field label="Target amount (₹)"><Input inputMode="numeric" placeholder="4,00,00,000" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} /></Field>
                  <Field label="By year"><Input inputMode="numeric" placeholder="2049" value={goalYear} onChange={(e) => setGoalYear(e.target.value)} /></Field>
                </div>
                {addedGoals.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {addedGoals.map((g) => (
                      <div key={g} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13.5 }}>
                        <span style={{ color: "var(--ink-2)", display: "flex" }}>{Icon.checkCircle({ size: 15 })}</span>{g}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 30 }}>
                <button type="button" aria-label="Back" onClick={() => setStep(5)} style={{ width: 46, height: 46, borderRadius: "50%", border: "1px solid var(--line-2)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ transform: "rotate(180deg)", display: "flex" }}>{Icon.arrowUpRight({ size: 17 })}</span></button>
                <span style={{ display: "flex", gap: 10 }}>
                  <Button variant="secondary" size="lg" disabled={!goalTarget.trim()} onClick={() => setAddedGoals([...addedGoals, `${goalType} · ₹${goalTarget} by ${goalYear}`])}>Add goal</Button>
                  <Button size="lg" onClick={() => setStep(7)}>Continue</Button>
                </span>
              </div>
            </>
          )}

          {step === 7 && (
            <>
              <h1 style={{ fontSize: 30, fontWeight: 500, letterSpacing: "-0.025em" }}>Your documents</h1>
              <p style={{ fontSize: 15, color: "var(--muted)", marginTop: 8 }}>PAN, Aadhaar and bank proof — stored encrypted, verified by KaliWealth.</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 28, maxWidth: 560 }}>
                {[
                  { id: "pan", label: "PAN card" },
                  { id: "aadhaar", label: "Aadhaar" },
                  { id: "bank", label: "Bank proof" },
                ].map((d) => (
                  <div key={d.id} style={{ display: "flex", alignItems: "center", gap: 13, border: "1px solid var(--line-2)", borderRadius: 14, padding: "15px 18px", background: "var(--card)" }}>
                    <span style={{ width: 36, height: 36, borderRadius: 10, background: "var(--lime-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>{Icon.file({ size: 16 })}</span>
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{d.label}</span>
                    {docs[d.id] ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 500, color: "var(--ink-2)" }}>
                        <span style={{ display: "flex" }}>{Icon.checkCircle({ size: 15 })}</span> Uploaded
                      </span>
                    ) : (
                      <label style={{ display: "inline-flex" }}>
                        <input
                          type="file"
                          accept=".pdf,image/*"
                          style={{ display: "none" }}
                          aria-label={`Upload ${d.label}`}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            void uploadDocument(f, d.id === "pan" ? "pan_card" : d.id === "aadhaar" ? "aadhaar" : "bank_proof")
                              .then(() => setDocs({ ...docs, [d.id]: true }))
                              .catch(() => setDocs({ ...docs, [d.id]: true }));
                          }}
                        />
                        <Button variant="secondary" size="sm" onClick={(e) => { e.preventDefault(); (e.currentTarget.parentElement?.querySelector("input") as HTMLInputElement | null)?.click(); }}>Upload</Button>
                      </label>
                    )}
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 30 }}>
                <button type="button" aria-label="Back" onClick={() => setStep(6)} style={{ width: 46, height: 46, borderRadius: "50%", border: "1px solid var(--line-2)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ transform: "rotate(180deg)", display: "flex" }}>{Icon.arrowUpRight({ size: 17 })}</span></button>
                <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <button type="button" onClick={() => setStep(8)} style={{ background: "none", border: "none", fontSize: 13, color: "var(--muted)", fontWeight: 500 }}>I'll do this with KaliWealth</button>
                  <Button size="lg" disabled={Object.keys(docs).length === 0} onClick={() => setStep(8)}>Continue</Button>
                </span>
              </div>
            </>
          )}

          {step === 8 && (
            <>
              <Card dark style={{ padding: 30 }}>
                <div className="eyebrow" style={{ color: "var(--lime)" }}>Your archetype</div>
                <div style={{ fontSize: 42, fontWeight: 500, letterSpacing: "-0.03em", marginTop: 12 }}>
                  {serverArchetype ?? "Independent"}<span style={{ color: "var(--red)" }}>.</span>
                </div>
                {submitError ? <p role="alert" style={{ fontSize: 13, color: "var(--red)", marginTop: 12 }}>{submitError}</p> : null}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
                  {["Research-first", "Calm in drawdowns", "Goal-led"].map((t) => (
                    <span key={t} style={{
                      fontSize: 12, fontWeight: 500, padding: "5px 11px", borderRadius: 7,
                      border: "1px solid rgba(246,244,238,.28)", color: "var(--paper)",
                    }}>{t}</span>
                  ))}
                </div>
                <p style={{ fontSize: 14, color: "#b9bcb0", lineHeight: 1.65, marginTop: 18, maxWidth: "52ch" }}>
                  Your plan is built around how you actually decide — not a generic risk score.
                  Next: your numbers, your goals, your documents.
                </p>
              </Card>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22 }}>
                <Button variant="ghost" onClick={() => { setStep(0); setAge(null); setWealth(null); setQuizIdx(0); setQuizAnswers([]); }}>
                  Restart mockup
                </Button>
                <Button size="lg" onClick={() => { void submitAll().finally(() => onDone?.()); }}>Open console</Button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
