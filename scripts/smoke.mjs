/**
 * Smoke test against a running demo worker (scripts use only fetch).
 * Usage: npm run dev:worker  (KW_DEMO=1)  then  npm run smoke
 * BASE env override: SMOKE_BASE=http://localhost:8787
 */
const BASE = process.env.SMOKE_BASE ?? "http://localhost:8787";
let cookie = "";
let failures = 0;
function check(name, ok, extra = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${extra ? ` — ${extra}` : ""}`);
  if (!ok) failures++;
}
async function req(path, opts = {}) {
  const headers = { "Content-Type": "application/json", ...(opts.headers ?? {}) };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${BASE}${path}`, { ...opts, headers });
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

const health = await req("/api/health");
check("health demo mode", health.body.mode === "demo", JSON.stringify(health.body));

const quiz = await req("/api/onboarding/quiz");
check("quiz has questions", Array.isArray(quiz.body.questions) && quiz.body.questions.length >= 8, `${quiz.body.questions?.length} questions`);
check("quiz leaks no scores", !JSON.stringify(quiz.body).includes('"scores"'));

const login = await req("/api/auth/login", { method: "POST", body: JSON.stringify({ email: "demo@kaliwealth.in", password: "kaliwealth-demo" }) });
check("demo login + cookie", login.status === 200 && cookie.startsWith("kw_session="));

const overview = await req("/api/me/overview");
check("overview populated", Boolean(overview.body.client?.name && overview.body.snapshot?.section_1?.archetype), overview.body.client?.name ?? "");

const bad = await req("/api/me/intents", { method: "POST", body: JSON.stringify({ kind: "nope" }) });
check("intent kind validated", bad.status === 400);

const intent = await req("/api/me/intents", { method: "POST", body: JSON.stringify({ kind: "step_up", amount: 1000, note: "smoke" }) });
check("intent created", intent.status === 201 && intent.body.intent?.kind === "step_up");

const funds = await req("/api/research/funds");
check("research funds", Array.isArray(funds.body.funds) && funds.body.funds.length > 0, `${funds.body.funds?.length} funds`);

const reportUrl = await req(`/api/me/reports/${overview.body.reportFiles?.[0]?.id ?? "x"}/url`);
check("report url endpoint responds", reportUrl.status === 200, JSON.stringify(reportUrl.body).slice(0, 80));

const submit = await req("/api/onboarding/submit", {
  method: "POST",
  body: JSON.stringify({
    name: "Smoke Test", email: "smoke@example.com", phone: "+919876543210",
    quizAnswers: Array(quiz.body.questions.length).fill(0),
    financials: { monthly_income: 100000, monthly_expenses: 40000, monthly_emi: 0 },
    goals: [{ type: "retirement", label: "Retirement", target_amount: 10000000, target_year: 2050 }],
  }),
});
check("onboarding submit computes archetype", submit.status === 200 && Boolean(submit.body.archetype), submit.body.archetype ?? JSON.stringify(submit.body).slice(0, 100));

const msg = await req("/api/me/messages", { method: "POST", body: JSON.stringify({ channel: "ai", body: "smoke question" }) });
check("message created", msg.status === 201 && msg.body.message?.body === "smoke question");

const thread = await req("/api/me/messages");
check("message persisted in thread", thread.body.messages?.some((m) => m.body === "smoke question"));

const form = new FormData();
form.append("kind", "pan_card");
form.append("file", new Blob(["%PDF-smoke"], { type: "application/pdf" }), "smoke-pan.pdf");
const upRes = await fetch(`${BASE}/api/onboarding/documents/upload`, {
  method: "POST",
  headers: cookie ? { Cookie: cookie } : {},
  body: form,
});
check("document upload accepted", upRes.status === 201, `status ${upRes.status}`);

console.log(failures ? `\n${failures} FAILURES` : "\nALL PASS");
process.exit(failures ? 1 : 0);
