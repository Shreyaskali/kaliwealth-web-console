/** Browser API client — talks to the BFF worker (httpOnly cookie session). */

export type StpCheck = { id: string; label: string; status: "pass" | "fail" | "review"; detail: string };

export async function stpStatus(): Promise<any> {
  const res = await fetch("/api/stp/status", { credentials: "include" });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function stpSaveKyc(details: Record<string, unknown>): Promise<{
  ok: boolean; checks: StpCheck[]; errors: string[]; reviews: string[];
}> {
  const res = await fetch("/api/stp/kyc", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(details),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function stpCreateUcc(): Promise<any> {
  const res = await fetch("/api/stp/ucc", { method: "POST", credentials: "include" });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, ...d };
  return d;
}

export async function stpAuthLink(): Promise<{ ok: boolean; url?: string; error?: string }> {
  const res = await fetch("/api/stp/auth-link", { method: "POST", credentials: "include" });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function stpRegisterMandate(body: Record<string, unknown>): Promise<any> {
  const res = await fetch("/api/stp/mandate", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const d = await res.json().catch(() => ({}));
  return { ok: res.ok, ...d };
}

export type Overview = {
  demo: boolean;
  client: { id: string; name: string; email: string; phone: string; status: string };
  snapshot: any | null;
  goals: any[];
  latestReport: any | null;
  reports: any[];
  reportFiles: any[];
  documents: any[];
  sipBook: any | null;
  capitalGains: any[];
  windfalls: any[];
};

async function parseError(res: Response): Promise<string> {
  const d = (await res.json().catch(() => ({}))) as { error?: string };
  return d.error || `Request failed (${res.status}). Please retry.`;
}

export async function fetchHealth(): Promise<{ ok: boolean; mode: string }> {
  const res = await fetch("/api/health", { credentials: "include" });
  if (!res.ok) throw new Error("Backend unreachable");
  return res.json();
}

export async function login(email: string, password: string): Promise<{ demo: boolean; email: string }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { demo?: boolean; email?: string };
  try { localStorage.setItem("kw_signed_in", "1"); } catch { /* ignore */ }
  return { demo: Boolean(data.demo), email: data.email ?? email };
}

export async function signup(payload: { name: string; email: string; phone: string; pan: string }): Promise<{ ok: boolean; requires_email_confirmation?: boolean; email?: string }> {
  const res = await fetch("/api/auth/signup", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function emailOtpStart(email: string): Promise<{ ok: boolean; demo?: boolean }> {
  const res = await fetch("/api/auth/email-otp/start", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function emailOtpVerify(email: string, code: string): Promise<{ ok: boolean; email?: string }> {
  const res = await fetch("/api/auth/email-otp/verify", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, code }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = await res.json();
  try { localStorage.setItem("kw_signed_in", "1"); } catch { /* ignore */ }
  return data;
}

export async function logout(): Promise<void> {
  try { localStorage.removeItem("kw_signed_in"); } catch { /* ignore */ }
  await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => undefined);
}

export async function refreshSession(): Promise<boolean> {
  const res = await fetch("/api/auth/refresh", { method: "POST", credentials: "include" }).catch(() => null);
  return Boolean(res?.ok);
}

export async function fetchOverview(): Promise<Overview> {
  let res = await fetch("/api/me/overview", { credentials: "include" });
  if (res.status === 401) {
    if (await refreshSession()) {
      res = await fetch("/api/me/overview", { credentials: "include" });
    }
  }
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function changePassword(password: string): Promise<void> {
  const res = await fetch("/api/auth/change-password", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) throw new Error(await parseError(res));
}

export function hasSessionHint(): boolean {
  try { return localStorage.getItem("kw_signed_in") === "1"; } catch { return false; }
}

export type IntentKind = "step_up" | "panic_hold" | "drift_fix" | "glidepath_stp" | "glidepath_swp" | "guardian";
export type Intent = { id: string; kind: IntentKind; amount: number | null; goal_id: string | null; note: string | null; status: string; created_at: string };

export async function fetchIntents(): Promise<Intent[]> {
  const res = await fetch("/api/me/intents", { credentials: "include" });
  if (!res.ok) throw new Error(await parseError(res));
  const d = (await res.json()) as { intents: Intent[] };
  return d.intents ?? [];
}

export async function createIntent(input: { kind: IntentKind; amount?: number | null; goal_id?: string | null; note?: string }): Promise<Intent> {
  const res = await fetch("/api/me/intents", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const d = (await res.json()) as { intent: Intent };
  return d.intent;
}

/* ---------- onboarding ---------- */

export async function otpStart(phoneE164: string): Promise<void> {
  const res = await fetch("/api/auth/otp/start", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: phoneE164 }),
  });
  if (!res.ok) throw new Error(await parseError(res));
}

export async function otpVerify(phoneE164: string, code: string): Promise<void> {
  const res = await fetch("/api/auth/otp/verify", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone: phoneE164, code }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  try { localStorage.setItem("kw_signed_in", "1"); } catch { /* ignore */ }
}

export type QuizQuestion = { text: string; options: { text: string }[] };

export async function fetchQuiz(): Promise<QuizQuestion[]> {
  const res = await fetch("/api/onboarding/quiz", { credentials: "include" });
  if (!res.ok) throw new Error(await parseError(res));
  const d = (await res.json()) as { questions: QuizQuestion[] };
  return d.questions;
}

export async function submitOnboarding(payload: {
  name: string; email: string; phone: string;
  quizAnswers: number[];
  financials: { monthly_income: number; monthly_expenses: number; monthly_emi: number };
  goals: { type: string; label: string; target_amount: number; target_year: number }[];
}): Promise<{ archetype: string }> {
  const res = await fetch("/api/onboarding/submit", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function addDocumentMeta(kind: "pan_card" | "aadhaar" | "bank_proof"): Promise<void> {
  const res = await fetch("/api/onboarding/documents", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, file_name: `${kind}.pdf` }),
  });
  if (!res.ok) throw new Error(await parseError(res));
}

export type FundRow = {
  name: string; category: string; group?: string; ter: number | null; aumCr: number | null;
  cagr3: number | null; rank: number | null; of: number | null; beatPct: number | null; flag: string | null;
};

export async function fetchFunds(): Promise<FundRow[]> {
  const res = await fetch("/api/research/funds", { credentials: "include" });
  if (!res.ok) throw new Error(await parseError(res));
  const d = (await res.json()) as { funds: FundRow[] };
  return d.funds ?? [];
}

export async function fetchReportUrl(id: string): Promise<string | null> {
  const res = await fetch(`/api/me/reports/${encodeURIComponent(id)}/url`, { credentials: "include" });
  if (!res.ok) return null;
  const d = (await res.json().catch(() => ({}))) as { url?: string | null };
  return d.url ?? null;
}

/** Upload a KYC document file (bytes → worker → R2 + metadata row). */
export async function uploadDocument(file: File, kind: "pan_card" | "aadhaar" | "bank_proof"): Promise<void> {
  const form = new FormData();
  form.append("file", file);
  form.append("kind", kind);
  const res = await fetch("/api/onboarding/documents/upload", { method: "POST", credentials: "include", body: form });
  if (!res.ok) throw new Error(await parseError(res));
}

export type WebMessage = {
  id: string; channel: string; direction: string; topic: string | null;
  body: string; attachment_name: string | null; created_at: string;
};

export async function fetchMessages(): Promise<WebMessage[]> {
  const res = await fetch("/api/me/messages", { credentials: "include" });
  if (!res.ok) throw new Error(await parseError(res));
  const d = (await res.json()) as { messages: WebMessage[] };
  return d.messages ?? [];
}

export async function sendMessage(input: { channel: "ai" | "email"; topic?: string; body: string }): Promise<WebMessage> {
  const res = await fetch("/api/me/messages", {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const d = (await res.json()) as { message: WebMessage };
  return d.message;
}

export async function fetchDocumentUrl(id: string): Promise<string | null> {
  const res = await fetch(`/api/me/documents/${encodeURIComponent(id)}/url`, { credentials: "include" });
  if (!res.ok) return null;
  const d = (await res.json().catch(() => ({}))) as { url?: string | null };
  return d.url ?? null;
}

export type Notice = {
  id: string; title: string; body: string; level: string; status: string;
  target: string | null; created_at: string;
};

export async function fetchNotifications(): Promise<Notice[]> {
  const res = await fetch("/api/me/notifications", { credentials: "include" });
  if (!res.ok) throw new Error(await parseError(res));
  const d = (await res.json()) as { notifications: Notice[] };
  return d.notifications ?? [];
}
