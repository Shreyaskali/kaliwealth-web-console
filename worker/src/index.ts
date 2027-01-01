/**
 * KaliWealth web console API (Cloudflare Worker + Hono).
 * Browser ──httpOnly cookie──▶ this worker ──service-role key──▶ Supabase
 * The JWT lives in an httpOnly cookie set by this worker after Supabase
 * password/OTP verification; it never touches localStorage.
 * Demo fixture mode: KW_DEMO=1 (local only, requires Supabase vars unset).
 */
import { Hono } from "hono";
import { cors } from "hono/cors";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { DEMO_EMAIL, DEMO_PASSWORD, fixtureOverview } from "./fixture";
import { ARCHETYPE_TO_SNAPSHOT, QUESTIONS, computeArchetype } from "./quiz";
import { PAN_RE, runStpChecks } from "./stp";

type Env = {
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  URL_SIGNING_SECRET?: string;
  ADVISOR_WORKER_URL?: string;
  ADVISOR?: Fetcher;
  REPORTS?: R2Bucket;
  KW_DEMO?: string;
};

const ACCESS_COOKIE = "kw_session";
const REFRESH_COOKIE = "kw_refresh";
const DEMO_TOKEN = "kw-demo-token";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors({
  origin: (o) => o || "*",
  credentials: true,
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Authorization", "Content-Type"],
}));

const demoEnabled = (e: Env) => e.KW_DEMO === "1" && !e.SUPABASE_URL;
const configured = (e: Env) => Boolean(e.SUPABASE_URL && e.SUPABASE_ANON_KEY && e.SUPABASE_SERVICE_ROLE_KEY);

function setSession(c: any, access: string, refresh?: string) {
  const secure = new URL(c.req.url).protocol === "https:";
  const base = { httpOnly: true, path: "/", sameSite: "Lax" as const, secure, maxAge: 60 * 60 };
  setCookie(c, ACCESS_COOKIE, access, base);
  if (refresh) setCookie(c, REFRESH_COOKIE, refresh, { ...base, maxAge: 60 * 60 * 24 * 30 });
}

/** Verify Supabase JWT (Authorization bearer or cookie). Returns user or null. */
async function verifyUser(env: Env, token: string) {
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: env.SUPABASE_ANON_KEY ?? "", Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  const u = (await res.json()) as { id?: string; email?: string };
  return u.id ? { id: u.id, email: u.email ?? "" } : null;
}

async function sbGet<T>(env: Env, table: string, query: string): Promise<T[]> {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`,
    },
  });
  if (!res.ok) throw new Error(`Supabase ${table} failed: ${res.status}`);
  return (await res.json()) as T[];
}

async function buildOverview(env: Env, authUserId: string) {
  const clients = await sbGet<any>(env, "snapshot_clients", `select=*&supabase_auth_id=eq.${authUserId}&limit=1`);
  const client = clients[0];
  if (!client) throw new Error("NO_CLIENT");
  const cid = client.id;
  const [snapshots, goalsByClient, reports, reportFiles, documents, sipBooks, capGains, windfalls, statements] = await Promise.all([
    sbGet<any>(env, "snapshots", `select=*&snapshot_client_id=eq.${cid}&order=created_at.desc&limit=1`),
    Promise.resolve([] as any[]),
    sbGet<any>(env, "client_monthly_reports", `select=*&snapshot_client_id=eq.${cid}&order=report_month.desc`),
    sbGet<any>(env, "client_report_files", `select=*&snapshot_client_id=eq.${cid}&order=report_month.desc`),
    sbGet<any>(env, "client_documents", `select=*&snapshot_client_id=eq.${cid}&order=uploaded_at.desc`),
    sbGet<any>(env, "client_sip_books", `select=*&snapshot_client_id=eq.${cid}&order=as_of.desc&limit=1`),
    sbGet<any>(env, "client_capital_gains", `select=id,snapshot_client_id,fy,scheme,term,sell_amount,taxable_gain,actual_gain,sell_date&snapshot_client_id=eq.${cid}&order=sell_date.desc&limit=200`),
    sbGet<any>(env, "windfall_allocations", `select=*&snapshot_client_id=eq.${cid}&order=created_at.desc`),
    sbGet<any>(env, "client_statement_uploads", `select=id,snapshot_client_id,bank,file_name,status,result,uploaded_at,completed_at&snapshot_client_id=eq.${cid}&status=eq.ready&order=completed_at.desc&limit=3`),
  ]);
  const goals = snapshots[0]
    ? await sbGet<any>(env, "goals", `select=*&snapshot_id=eq.${snapshots[0].id}&order=priority_order.asc`)
    : [];
  return {
    demo: false,
    client: {
      id: client.id, name: client.name, email: client.email, phone: client.phone,
      status: client.status, pan: client.pan ?? null, bse_client_code: client.bse_client_code ?? null,
    },
    snapshot: snapshots[0] ?? null,
    goals,
    latestReport: reports[0] ?? null,
    reports: reports.map((r: any) => ({ ...r, source: r.source === "custom_pipeline" ? "custom_pipeline" : "investwell" })),
    reportFiles: reportFiles.map((f: any) => ({
      ...f,
      source: /-\d{4}-\d{2}-\d{2}-portfolio\.pdf$|capital-gains/i.test(String(f.file_name ?? "")) ? "custom_pipeline" : "investwell",
    })),
    documents,
    sipBook: sipBooks[0] ?? null,
    capitalGains: capGains, windfalls,
    statement: statements[0] ?? null,
  };
}

async function requireUser(c: any) {
  const env = c.env as Env;
  const bearer = (c.req.header("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const token = bearer || getCookie(c, ACCESS_COOKIE) || "";
  if (!token) return c.json({ error: "Missing session" }, 401);
  if (demoEnabled(env) && token === DEMO_TOKEN) return { id: "demo", email: DEMO_EMAIL };
  if (!configured(env)) return c.json({ error: "Backend not configured (set Supabase env or KW_DEMO=1 locally)" }, 503);
  const user = await verifyUser(env, token);
  if (!user) return c.json({ error: "Invalid or expired session" }, 401);
  return user;
}

/* ---------- Client self-service BSE UCC + mandate (STP) ---------- */

const advisorBase = (env: Env) =>
  (env.ADVISOR_WORKER_URL || "https://kaliwealth-advisor-console.kaliwealth-in.workers.dev").replace(/\/+$/, "");

async function advisorSelf(c: any, env: Env, path: string, method = "GET", body?: unknown) {
  const token = (c.req.header("Authorization") ?? "").replace(/^Bearer\s+/i, "") || getCookie(c, ACCESS_COOKIE) || "";
  const init = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  };
  const res = env.ADVISOR
    ? await env.ADVISOR.fetch(`https://advisor.internal${path}`, init)
    : await fetch(`${advisorBase(env)}${path}`, init);
  const data = (await res.json().catch(() => ({}))) as any;
  return c.json(data, res.status);
}

async function stpClient(c: any, env: Env) {
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  const rows = await sbGet<any>(env, "snapshot_clients", `select=id,name,email,pan&supabase_auth_id=eq.${user.id}&limit=1`);
  const client = rows[0];
  if (!client) return c.json({ error: "Client record not found. Please complete signup first." }, 404);
  return client;
}

app.get("/api/stp/status", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  if (demoEnabled(env)) return c.json({ ok: true, demo: true, onboarding: null, mandates: [] });
  return advisorSelf(c, env, "/api/self/status");
});

app.post("/api/stp/kyc", async (c) => {
  const env = c.env as Env;
  const client = await stpClient(c, env);
  if (client instanceof Response) return client;
  const d = (await c.req.json().catch(() => null)) as any;
  if (!d || typeof d !== "object") return c.json({ error: "Invalid KYC payload" }, 400);
  if (demoEnabled(env)) return c.json({ ok: true, demo: true, checks: [] });
  const checks = runStpChecks(client, d);
  const [saved] = await sbUpsert(env, "client_onboarding", {
    snapshot_client_id: client.id,
    stage: "details",
    details: d,
    advisor_notes: checks.reviews.length ? checks.reviews.join(" | ").slice(0, 1500) : null,
  }, "snapshot_client_id");
  return c.json({ ok: true, checks: checks.checks, errors: checks.errors, reviews: checks.reviews, setup: saved });
});

app.post("/api/stp/ucc", async (c) => {
  const env = c.env as Env;
  const client = await stpClient(c, env);
  if (client instanceof Response) return client;
  if (demoEnabled(env)) return c.json({ ok: false, error: "UCC creation is unavailable in demo mode" }, 400);
  const setup = await sbGet<any>(env, "client_onboarding", `select=details,stage&snapshot_client_id=eq.${client.id}&limit=1`);
  const details = setup[0]?.details;
  if (!details) return c.json({ error: "Save your KYC details and pass the checks first" }, 400);
  const [others, codes] = await Promise.all([
    sbGet<any>(env, "snapshot_clients", `select=pan&pan=not.is.null&id=neq.${client.id}`),
    sbGet<any>(env, "client_onboarding", `select=bse_client_code&bse_client_code=not.is.null`),
  ]);
  const checks = runStpChecks(client, details, {
    existingPans: others.map((r: any) => String(r.pan ?? "")),
    existingCodes: codes.map((r: any) => String(r.bse_client_code ?? "")),
  });
  if (checks.errors.length) return c.json({ ok: false, error: "Additional checks failed before UCC creation", checks: checks.checks, errors: checks.errors }, 422);
  return advisorSelf(c, env, "/api/self/ucc", "POST");
});

app.post("/api/stp/auth-link", async (c) => {
  const env = c.env as Env;
  const client = await stpClient(c, env);
  if (client instanceof Response) return client;
  if (demoEnabled(env)) return c.json({ ok: false, error: "Unavailable in demo mode" }, 400);
  return advisorSelf(c, env, "/api/self/auth-link", "POST");
});

app.post("/api/stp/mandate", async (c) => {
  const env = c.env as Env;
  const client = await stpClient(c, env);
  if (client instanceof Response) return client;
  const body = (await c.req.json().catch(() => null)) as any;
  if (!body) return c.json({ error: "Invalid mandate payload" }, 400);
  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount <= 0) return c.json({ error: "Enter a valid per-debit cap" }, 400);
  if (!["X", "I", "N"].includes(String(body.mandate_type))) return c.json({ error: "Choose XSIP, ISIP or Net banking" }, 400);
  if (!/^\d{8,18}$/.test(String(body.account_no ?? "")) || !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(String(body.ifsc_code ?? "").toUpperCase())) {
    return c.json({ error: "Enter a valid bank account number and IFSC" }, 400);
  }
  // Bank account must match the verified UCC bank account — prevents debit redirection.
  const setup = await sbGet<any>(env, "client_onboarding", `select=details&snapshot_client_id=eq.${client.id}&limit=1`);
  const uccBank = setup[0]?.details;
  if (uccBank && (String(uccBank.account_no) !== String(body.account_no) || String(uccBank.ifsc).toUpperCase() !== String(body.ifsc_code).toUpperCase())) {
    return c.json({ error: "Mandate bank account and IFSC must match your verified KYC bank account" }, 422);
  }
  if (demoEnabled(env)) return c.json({ ok: false, error: "Unavailable in demo mode" }, 400);
  return advisorSelf(c, env, "/api/self/mandate", "POST", body);
});

app.get("/api/health", (c) => {
  const env = c.env as Env;
  return c.json({ ok: true, mode: demoEnabled(env) ? "demo" : configured(env) ? "production" : "unconfigured" });
});

app.post("/api/auth/login", async (c) => {
  const env = c.env as Env;
  const body = (await c.req.json().catch(() => null)) as { email?: string; password?: string } | null;
  const email = body?.email?.trim().toLowerCase();
  const password = body?.password ?? "";
  if (!email || !password) return c.json({ error: "Email and password are required" }, 400);

  if (demoEnabled(env)) {
    if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
      setSession(c, DEMO_TOKEN);
      return c.json({ ok: true, email, demo: true });
    }
    return c.json({ error: "Demo credentials do not match. Use the demo login shown on screen." }, 401);
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);

  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_ANON_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok) return c.json({ error: data.error_description || data.msg || "Login failed. Check your email and password." }, 401);
  setSession(c, data.access_token, data.refresh_token);
  return c.json({ ok: true, email: data.user?.email ?? email, demo: false });
});

/**
 * Client-facing signup: create the Supabase auth login (password = PAN,
 * password_change_required on first login), the snapshot_clients row, and
 * immediately establish an httpOnly session for the onboarding quiz.
 * All writes use the service-role key; no credentials reach the browser.
 */
app.post("/api/auth/signup", async (c) => {
  const env = c.env as Env;
  const body = (await c.req.json().catch(() => null)) as any;
  const name = String(body?.name ?? "").trim().replace(/\s+/g, " ").slice(0, 120);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const pan = String(body?.pan ?? "").trim().toUpperCase();
  const digits = String(body?.phone ?? "").replace(/\D/g, "");
  const phone = digits.length === 10 ? `+91${digits}` : digits.length > 10 ? `+${digits}` : "";

  if (name.length < 2) return c.json({ error: "Enter your full name" }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return c.json({ error: "Enter a valid email address" }, 400);
  if (!PAN_RE.test(pan)) return c.json({ error: "Enter a valid PAN (e.g. ABCDE1234F)" }, 400);
  if (!phone) return c.json({ error: "Enter a valid mobile number" }, 400);
  if (demoEnabled(env)) return c.json({ error: "Signup is unavailable in demo mode" }, 400);
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);

  try {
    const [byEmail, byPan] = await Promise.all([
      sbGet<any>(env, "snapshot_clients", `select=id&email=eq.${encodeURIComponent(email)}&limit=1`),
      sbGet<any>(env, "snapshot_clients", `select=id&pan=eq.${pan}&limit=1`),
    ]);
    if (byEmail.length || byPan.length) {
      return c.json({ error: "An account with this email or PAN already exists. Please sign in." }, 409);
    }

    const create = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
        Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password: pan,
        email_confirm: true,
        user_metadata: { name, password_change_required: true },
      }),
    });
    const created = (await create.json().catch(() => ({}))) as any;
    if (!create.ok || !created.id) {
      if (/already registered|already exists/i.test(created?.msg ?? created?.error ?? "")) {
        return c.json({ error: "An account with this email already exists. Please sign in." }, 409);
      }
      return c.json({ error: created?.msg ?? created?.error ?? "Could not create your login. Please retry." }, 400);
    }

    try {
      await sbInsert(env, "snapshot_clients", [{
        name, email, phone, pan,
        supabase_auth_id: created.id,
        status: "onboarding",
      }]);
    } catch (err) {
      // Roll back the auth user so no orphan login remains.
      await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users/${created.id}`, {
        method: "DELETE",
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`,
        },
      }).catch(() => undefined);
      throw err;
    }

    return c.json({ ok: true, requires_email_confirmation: true, email });
  } catch {
    return c.json({ error: "Could not complete signup right now. Please retry." }, 502);
  }
});

/** Send a 6-digit email confirmation code via Supabase Auth OTP. */
app.post("/api/auth/email-otp/start", async (c) => {
  const env = c.env as Env;
  const body = (await c.req.json().catch(() => null)) as { email?: string } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return c.json({ error: "Enter a valid email address" }, 400);
  if (demoEnabled(env)) return c.json({ ok: true, demo: true, email });
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/otp`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_ANON_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({ email, create_user: false }),
  });
  if (!res.ok) {
    const d = (await res.json().catch(() => ({}))) as any;
    const raw = String(d.error_description || d.msg || "");
    if (/rate limit|too many|security purposes/i.test(raw)) {
      return c.json({ error: "Too many confirmation emails requested. Please wait a few minutes, then tap Resend code." }, 429);
    }
    return c.json({ error: raw || "Could not send the code. Please retry." }, 502);
  }
  return c.json({ ok: true, email });
});

/** Verify the 6-digit email code and establish the httpOnly cookie session. */
app.post("/api/auth/email-otp/verify", async (c) => {
  const env = c.env as Env;
  const body = (await c.req.json().catch(() => null)) as { email?: string; code?: string } | null;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const code = String(body?.code ?? "").replace(/\D/g, "");
  if (!email || code.length < 6 || code.length > 8) return c.json({ error: "Enter the verification code sent to your email" }, 400);
  if (demoEnabled(env)) {
    if (code !== "123456") return c.json({ error: "That code doesn't match. Demo code is 123456." }, 401);
    setSession(c, DEMO_TOKEN);
    return c.json({ ok: true, demo: true, email });
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/verify`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_ANON_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({ email, token: code, type: "email" }),
  });
  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok || !data.access_token) {
    return c.json({ error: data.error_description || data.msg || "That code doesn't match. Please check and retry." }, 401);
  }
  setSession(c, data.access_token, data.refresh_token);
  return c.json({ ok: true, email });
});

app.post("/api/auth/refresh", async (c) => {
  const env = c.env as Env;
  if (demoEnabled(env)) return c.json({ ok: true, demo: true });
  const refresh = getCookie(c, REFRESH_COOKIE);
  if (!refresh || !configured(env)) return c.json({ error: "No session to refresh" }, 401);
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_ANON_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
  });
  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok) return c.json({ error: "Session expired. Please sign in again." }, 401);
  setSession(c, data.access_token, data.refresh_token);
  return c.json({ ok: true });
});

app.post("/api/auth/logout", (c) => {
  deleteCookie(c, ACCESS_COOKIE, { path: "/" });
  deleteCookie(c, REFRESH_COOKIE, { path: "/" });
  return c.json({ ok: true });
});

app.post("/api/auth/change-password", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  const body = (await c.req.json().catch(() => null)) as { password?: string } | null;
  const password = body?.password ?? "";
  if (password.length < 8) return c.json({ error: "Password must be at least 8 characters" }, 400);
  if (demoEnabled(env)) return c.json({ ok: true, demo: true });
  const token = (c.req.header("Authorization") ?? "").replace(/^Bearer\s+/i, "") || getCookie(c, ACCESS_COOKIE) || "";
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    method: "PUT",
    headers: { apikey: env.SUPABASE_ANON_KEY ?? "", Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) return c.json({ error: "Could not update password. Please try again." }, 400);
  return c.json({ ok: true });
});

app.get("/api/me", async (c) => {
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  const env = c.env as Env;
  return c.json({ email: user.email, demo: demoEnabled(env) });
});

app.get("/api/me/overview", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  if (demoEnabled(env)) return c.json(fixtureOverview);
  try {
    return c.json(await buildOverview(env, user.id));
  } catch (err) {
    if (err instanceof Error && err.message === "NO_CLIENT") {
      return c.json({ error: "No investor profile is linked to this login yet. Contact your adviser." }, 404);
    }
    return c.json({ error: "Could not load your data. Please retry." }, 502);
  }
});

const INTENT_KINDS = ["step_up", "panic_hold", "drift_fix", "glidepath_stp", "glidepath_swp", "guardian"] as const;
type IntentKind = (typeof INTENT_KINDS)[number];

const demoMessages: any[] = [
  { id: "demo-msg-1", channel: "email", direction: "out", topic: "Mid-cap allocation review", body: "Hi team, my mid-cap holdings have lagged the plan return path this year. Should I rebalance now, and what would the LTCG tax impact be?", attachment_name: null, created_at: "2026-11-22T10:15:00Z" },
  { id: "demo-msg-2", channel: "email", direction: "in", topic: "Mid-cap allocation review", body: "Hi Aarav, good question. Because these units are past 12 months, the gains qualify as LTCG and the annual ₹1.25L exemption can absorb most of the rebalance. We would phase the shift across two financial years so tax does not reduce the return you are aiming for. Nothing moves until you review and approve the plan.", attachment_name: "portfolio-review-nov.pdf", created_at: "2026-11-23T15:40:00Z" },
];

const demoIntents: any[] = [
  { id: "demo-int-1", kind: "step_up", amount: 3000, goal_id: null, note: "Step up retirement SIP by ₹3,000", status: "actioned", adviser_note: null, created_at: "2026-09-02T10:00:00Z" },
  { id: "demo-int-2", kind: "drift_fix", amount: null, goal_id: null, note: "Rebalance equity back to 72%", status: "proposed", adviser_note: null, created_at: "2026-10-19T10:00:00Z" },
];

async function resolveClientId(env: Env, authUserId: string): Promise<string | null> {
  const rows = await sbGet<any>(env, "snapshot_clients", `select=id&supabase_auth_id=eq.${authUserId}&limit=1`);
  return rows[0]?.id ?? null;
}

app.get("/api/me/intents", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  if (demoEnabled(env)) return c.json({ intents: demoIntents });
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const rows = await sbGet<any>(env, "client_behaviour_actions", `select=*&snapshot_client_id=eq.${cid}&order=created_at.desc&limit=50`);
  return c.json({ intents: rows });
});

app.post("/api/me/intents", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  const body = (await c.req.json().catch(() => null)) as { kind?: string; amount?: number | null; goal_id?: string | null; note?: string } | null;
  const kind = body?.kind as IntentKind | undefined;
  if (!kind || !INTENT_KINDS.includes(kind)) return c.json({ error: `kind must be one of ${INTENT_KINDS.join(", ")}` }, 400);
  const amount = body?.amount != null && Number.isFinite(Number(body.amount)) ? Number(body.amount) : null;
  const note = typeof body?.note === "string" ? body.note.slice(0, 500) : null;

  if (demoEnabled(env)) {
    const row = { id: `demo-${Date.now()}`, kind, amount, goal_id: body?.goal_id ?? null, note, status: "proposed", adviser_note: null, created_at: new Date().toISOString() };
    demoIntents.unshift(row);
    return c.json({ intent: row }, 201);
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/client_behaviour_actions`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`,
      "Content-Type": "application/json", Prefer: "return=representation",
    },
    body: JSON.stringify({ snapshot_client_id: cid, kind, amount, goal_id: body?.goal_id ?? null, note, status: "proposed" }),
  });
  if (!res.ok) return c.json({ error: "Could not save intent. Please retry." }, 502);
  const rows = (await res.json()) as any[];
  return c.json({ intent: rows[0] }, 201);
});


/* ---------- Onboarding: quiz, OTP, submit ---------- */

const demoOnboarding = {
  submissions: [] as any[],
  documents: [] as any[],
};

function e164(phone: string): string | null {
  const digits = phone.replace(/[^0-9+]/g, "");
  if (/^\+[1-9]\d{7,14}$/.test(digits)) return digits;
  const bare = digits.replace(/^\+/, "");
  if (/^[6-9]\d{9}$/.test(bare)) return `+91${bare}`;
  return null;
}

/** Public quiz questions — text only, score weights never leave the worker. */
app.get("/api/onboarding/quiz", (c) => {
  return c.json({
    questions: QUESTIONS.map((q) => ({
      text: q.text,
      options: q.options.map((o) => ({ text: o.text })),
    })),
  });
});

app.post("/api/auth/otp/start", async (c) => {
  const env = c.env as Env;
  const body = (await c.req.json().catch(() => null)) as { phone?: string } | null;
  const phone = body?.phone ? e164(body.phone) : null;
  if (!phone) return c.json({ error: "Enter a valid mobile number" }, 400);
  if (demoEnabled(env)) return c.json({ ok: true, demo: true, phone });
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/otp`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_ANON_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({ phone, create_user: true }),
  });
  if (!res.ok) return c.json({ error: "Could not send the code. Please retry." }, 502);
  return c.json({ ok: true, phone });
});

app.post("/api/auth/otp/verify", async (c) => {
  const env = c.env as Env;
  const body = (await c.req.json().catch(() => null)) as { phone?: string; code?: string } | null;
  const phone = body?.phone ? e164(body.phone) : null;
  const code = (body?.code ?? "").replace(/\D/g, "");
  if (!phone || code.length !== 6) return c.json({ error: "Enter the 6-digit code we sent you" }, 400);
  if (demoEnabled(env)) {
    if (code !== "123456") return c.json({ error: "That code doesn't match. Demo code is 123456." }, 401);
    setSession(c, DEMO_TOKEN);
    return c.json({ ok: true, demo: true, phone });
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const res = await fetch(`${env.SUPABASE_URL}/auth/v1/verify`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_ANON_KEY ?? "", "Content-Type": "application/json" },
    body: JSON.stringify({ type: "sms", phone, token: code }),
  });
  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok) return c.json({ error: data.error_description || data.msg || "That code doesn't match. Please check and retry." }, 401);
  setSession(c, data.access_token, data.refresh_token);
  return c.json({ ok: true, phone, email: data.user?.email ?? null });
});

async function sbUpsert(env: Env, table: string, row: any, onConflict: string) {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}?on_conflict=${onConflict}`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`,
      "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=representation",
    },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`upsert ${table} failed: ${res.status}`);
  return (await res.json()) as any[];
}

async function sbInsert(env: Env, table: string, rows: any[]) {
  const res = await fetch(`${env.SUPABASE_URL}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`,
      "Content-Type": "application/json", Prefer: "return=representation",
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error(`insert ${table} failed: ${res.status}`);
  return (await res.json()) as any[];
}

async function sbDelete(env: Env, table: string, query: string) {
  await fetch(`${env.SUPABASE_URL}/rest/v1/${table}?${query}`, {
    method: "DELETE",
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY ?? "",
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`,
    },
  });
}

/**
 * Submit onboarding: archetype computed SERVER-side from quiz answers,
 * snapshot sections 1–2 written, goals replaced. Mirrors the Expo app's
 * onboarding (section_1 shape identical to lib/quiz.ts save()).
 */
app.post("/api/onboarding/submit", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  const body = (await c.req.json().catch(() => null)) as any;
  const answers: Record<number, number> = {};
  const rawAnswers: number[] = Array.isArray(body?.quizAnswers) ? body.quizAnswers : [];
  rawAnswers.forEach((v, i) => { if (Number.isInteger(v)) answers[i] = v; });
  if (Object.keys(answers).length !== QUESTIONS.length) {
    return c.json({ error: `Please answer all ${QUESTIONS.length} quiz questions` }, 400);
  }
  const { archetype } = computeArchetype(answers);
  const section1 = {
    archetype: ARCHETYPE_TO_SNAPSHOT[archetype.id],
    traits: archetype.traits,
    behavioural_notes: `Self-reported at signup — quiz result: ${archetype.name}`,
  };
  const fin = body?.financials ?? {};
  const num = (v: any) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  const section2 = {
    monthly_income: num(fin.monthly_income),
    monthly_expenses: num(fin.monthly_expenses),
    monthly_emi: num(fin.monthly_emi),
    existing_investments: num(fin.existing_investments),
    insurance_coverage: num(fin.insurance_coverage),
    total_liabilities: num(fin.total_liabilities),
    emergency_fund_months: num(fin.emergency_fund_months),
    notes: typeof fin.notes === "string" ? fin.notes.slice(0, 2000) : "",
  };
  const goalsIn: any[] = Array.isArray(body?.goals) ? body.goals.slice(0, 12) : [];
  const pan: string | undefined = body?.pan ? String(body.pan).toUpperCase() : undefined;
  if (pan && !PAN_RE.test(pan)) return c.json({ error: "PAN format looks off (e.g. ABCDE1234F)" }, 400);

  if (demoEnabled(env)) {
    const row = { section_1: section1, section_2: section2, goals: goalsIn, pan: pan ?? null, at: new Date().toISOString() };
    demoOnboarding.submissions.unshift(row);
    return c.json({ ok: true, demo: true, archetype: archetype.name, snapshotArchetype: section1.archetype });
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);

  const name = String(body?.name ?? "").trim().slice(0, 120);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const phone = body?.phone ? e164(String(body.phone)) : null;
  if (!name || !email || !phone) return c.json({ error: "Name, email and a valid mobile number are required" }, 400);

  let cid = await resolveClientId(env, user.id);
  if (!cid) {
    const inserted = await sbInsert(env, "snapshot_clients", [{
      name, email, phone, supabase_auth_id: user.id, status: "onboarding", ...(pan ? { pan } : {}),
    }]);
    cid = inserted[0].id;
  }
  const existing = await sbGet<any>(env, "snapshots", `select=*&snapshot_client_id=eq.${cid}&limit=1`);
  const prev = existing[0] ?? {};
  const [snapRow] = await sbUpsert(env, "snapshots", {
    snapshot_client_id: cid,
    section_1: section1,
    section_2: section2,
    section_4: prev.section_4 ?? {},
    section_5: prev.section_5 ?? {},
  }, "snapshot_client_id");

  if (goalsIn.length) {
    await sbDelete(env, "goals", `snapshot_id=eq.${snapRow.id}`);
    await sbInsert(env, "goals", goalsIn.map((g: any, i: number) => ({
      snapshot_id: snapRow.id,
      type: ["retirement", "education", "home", "vehicle", "travel", "other"].includes(g.type) ? g.type : "other",
      label: String(g.label ?? g.type ?? "Goal").slice(0, 120),
      target_amount: num(g.target_amount),
      target_year: Math.round(num(g.target_year)) || new Date().getFullYear() + 10,
      monthly_sip_needed: g.monthly_sip_needed != null ? num(g.monthly_sip_needed) : null,
      saved_amount: g.saved_amount != null ? num(g.saved_amount) : null,
      priority_order: i + 1,
    })));
  }
  return c.json({ ok: true, archetype: archetype.name, snapshotArchetype: section1.archetype, clientId: cid });
});

app.post("/api/onboarding/documents", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  const body = (await c.req.json().catch(() => null)) as { kind?: string; file_name?: string } | null;
  const kind = body?.kind;
  if (!["pan_card", "aadhaar", "bank_proof"].includes(kind ?? "")) {
    return c.json({ error: "kind must be pan_card, aadhaar or bank_proof" }, 400);
  }
  if (demoEnabled(env)) {
    const row = { id: `demo-doc-${Date.now()}`, kind, file_name: body?.file_name ?? `${kind}.pdf`, status: "uploaded" };
    demoOnboarding.documents.unshift(row);
    return c.json({ document: row }, 201);
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const [row] = await sbInsert(env, "client_documents", [{
    snapshot_client_id: cid, kind, status: "uploaded",
    file_name: String(body?.file_name ?? `${kind}.pdf`).slice(0, 200),
    r2_key: `pending/${cid}/${kind}`,
  }]);
  return c.json({ document: row }, 201);
});

/* ---------- Document upload (bytes -> R2, metadata -> client_documents) ---------- */

app.post("/api/onboarding/documents/upload", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  const form = await c.req.parseBody().catch(() => null) as any;
  const file = form?.file as File | undefined;
  const kind = String(form?.kind ?? "");
  if (!file || !["pan_card", "aadhaar", "bank_proof"].includes(kind)) {
    return c.json({ error: "Send a file with kind pan_card, aadhaar or bank_proof" }, 400);
  }
  if (file.size > 10 * 1024 * 1024) return c.json({ error: "File must be 10 MB or smaller" }, 413);

  if (demoEnabled(env)) {
    return c.json({ document: { id: `demo-${Date.now()}`, kind, file_name: file.name, status: "uploaded", demo: true } }, 201);
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const safeName = file.name.replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 80);
  const key = `clients/${cid}/kyc/${kind}-${Date.now()}-${safeName}`;
  if (env.REPORTS) {
    await env.REPORTS.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type || "application/pdf" },
    });
  }
  const [row] = await sbInsert(env, "client_documents", [{
    snapshot_client_id: cid, kind, status: "uploaded", file_name: safeName, r2_key: key,
  }]);
  return c.json({ document: row }, 201);
});

/* ---------- Messages (AI ask + team email threads) ---------- */

app.get("/api/me/messages", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  if (demoEnabled(env)) return c.json({ messages: demoMessages });
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const rows = await sbGet<any>(env, "web_messages", `select=*&snapshot_client_id=eq.${cid}&order=created_at.asc&limit=100`);
  return c.json({ messages: rows });
});

app.post("/api/me/messages", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  const body = (await c.req.json().catch(() => null)) as { channel?: string; topic?: string; body?: string; attachment_name?: string } | null;
  const channel = body?.channel === "ai" ? "ai" : "email";
  const text = String(body?.body ?? "").trim().slice(0, 4000);
  if (!text) return c.json({ error: "Message body is required" }, 400);
  const topic = body?.topic ? String(body.topic).slice(0, 200) : null;

  if (demoEnabled(env)) {
    const row = { id: `demo-msg-${Date.now()}`, channel, direction: "out", topic, body: text, attachment_name: body?.attachment_name ?? null, created_at: new Date().toISOString() };
    demoMessages.push(row);
    return c.json({ message: row }, 201);
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const [row] = await sbInsert(env, "web_messages", [{
    snapshot_client_id: cid, channel, direction: "out", topic, body: text,
    attachment_name: body?.attachment_name ?? null,
  }]);
  return c.json({ message: row }, 201);
});

/* ---------- Signed report PDF URLs (HMAC, 5-min, streams from R2) ---------- */

async function hmacSign(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  let bin = "";
  for (const b of new Uint8Array(mac)) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function timingSafe(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

/* ---------- Notifications (derived from live data + intents) ---------- */

app.get("/api/me/notifications", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  if (demoEnabled(env)) {
    return c.json({ notifications: [
      { id: "n1", title: "SIP debit due on the 20th", body: "HDFC Mid-Cap Opportunities ₹10,000 did not debit in December. Check your bank mandate.", level: "warn", status: "Pending", target: "reports", created_at: "2026-12-20T09:00:00Z" },
      { id: "n2", title: "Order waiting for your BSE 2FA", body: "ORD-7418 · Quant Small Cap XSIP ₹8,000 is awaiting your authorisation.", level: "warn", status: "Pending", target: "orders", created_at: "2026-12-12T11:00:00Z" },
      { id: "n3", title: "Monthly portfolio report ready", body: "Your November 2026 statement has been imported and is ready to view.", level: "info", status: "Completed", target: "reports", created_at: "2026-12-05T10:00:00Z" },
    ] });
  }
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const [intents, files] = await Promise.all([
    sbGet<any>(env, "client_behaviour_actions", `select=id,kind,note,status,created_at&snapshot_client_id=eq.${cid}&order=created_at.desc&limit=10`).catch(() => [] as any[]),
    sbGet<any>(env, "client_report_files", `select=id,file_name,report_month,uploaded_at&snapshot_client_id=eq.${cid}&order=uploaded_at.desc&limit=3`).catch(() => [] as any[]),
  ]);
  const out: any[] = files.map((f) => ({
    id: `report-${f.id}`, title: "Monthly report ready",
    body: `${f.file_name || "Your statement"} is available to view.`,
    level: "info", status: "Completed", target: "reports", created_at: f.uploaded_at,
  }));
  for (const it of intents) {
    out.push({
      id: `intent-${it.id}`,
      title: `Intent: ${String(it.kind).replace(/_/g, " ")}`,
      body: it.note || "Sent to the KaliWealth team for review.",
      level: it.status === "proposed" ? "warn" : "info",
      status: it.status === "proposed" ? "Pending" : it.status === "actioned" ? "Completed" : "Partial",
      target: "journal",
      created_at: it.created_at,
    });
  }
  out.sort((a, b) => String(b.created_at).localeCompare(String(a.created_at)));
  return c.json({ notifications: out });
});

app.get("/api/me/reports/:id/url", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  if (demoEnabled(env)) return c.json({ url: null, demo: true, note: "Demo mode: report PDFs are not attached." });
  if (!configured(env) || !env.URL_SIGNING_SECRET) return c.json({ url: null, note: "Report links activate with the backend." });
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const id = c.req.param("id");
  const rows = await sbGet<any>(env, "client_report_files", `select=r2_key,file_name&snapshot_client_id=eq.${cid}&id=eq.${id}&limit=1`);
  const row = rows[0];
  if (!row) return c.json({ error: "Report not found" }, 404);
  return c.json(await signedFileLink(env, c.req.url, row.r2_key, row.file_name));
});

async function signedFileLink(env: Env, requestUrl: string, key: string, fileName: string | null) {
  const exp = Math.floor(Date.now() / 1000) + 300;
  const sig = await hmacSign(env.URL_SIGNING_SECRET ?? "", `${key}:${exp}`);
  const origin = new URL(requestUrl).origin;
  return { url: `${origin}/api/me/files?k=${encodeURIComponent(key)}&exp=${exp}&sig=${sig}`, file_name: fileName };
}

app.get("/api/me/documents/:id/url", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  if (demoEnabled(env)) return c.json({ url: null, note: "Demo mode: documents are not attached." });
  if (!configured(env) || !env.URL_SIGNING_SECRET) return c.json({ error: "Document links not configured" }, 503);
  const cid = await resolveClientId(env, user.id);
  if (!cid) return c.json({ error: "No investor profile linked" }, 404);
  const id = c.req.param("id");
  const rows = await sbGet<any>(env, "client_documents", `select=r2_key,file_name&snapshot_client_id=eq.${cid}&id=eq.${id}&limit=1`);
  const row = rows[0];
  if (!row) return c.json({ error: "Document not found" }, 404);
  return c.json(await signedFileLink(env, c.req.url, row.r2_key, row.file_name));
});

/** Single signed-file stream for both report PDFs and KYC documents (5-min HMAC). */
app.get("/api/me/files", async (c) => {
  const env = c.env as Env;
  const key = c.req.query("k") ?? "";
  const exp = Number(c.req.query("exp") ?? "0");
  const sig = c.req.query("sig") ?? "";
  if (!key || !exp || !sig || !env.URL_SIGNING_SECRET) return c.json({ error: "bad request" }, 400);
  if (exp < Math.floor(Date.now() / 1000)) return c.json({ error: "link expired" }, 403);
  const expected = await hmacSign(env.URL_SIGNING_SECRET, `${key}:${exp}`);
  if (!timingSafe(sig, expected)) return c.json({ error: "bad signature" }, 403);
  if (!env.REPORTS) return c.json({ error: "storage not configured" }, 503);
  const object = await env.REPORTS.get(key);
  if (!object) return c.json({ error: "not found" }, 404);
  const headers = new Headers();
  headers.set("Content-Type", object.httpMetadata?.contentType ?? "application/octet-stream");
  headers.set("Content-Disposition", "inline");
  headers.set("Cache-Control", "private, max-age=300");
  return new Response(object.body, { headers });
});

app.get("/api/me/reports/file", async (c) => {
  const env = c.env as Env;
  const key = c.req.query("k") ?? "";
  const exp = Number(c.req.query("exp") ?? "0");
  const sig = c.req.query("sig") ?? "";
  if (!key || !exp || !sig || !env.URL_SIGNING_SECRET) return c.json({ error: "bad request" }, 400);
  if (exp < Math.floor(Date.now() / 1000)) return c.json({ error: "link expired" }, 403);
  const expected = await hmacSign(env.URL_SIGNING_SECRET, `${key}:${exp}`);
  if (!timingSafe(sig, expected)) return c.json({ error: "bad signature" }, 403);
  if (!env.REPORTS) return c.json({ error: "storage not configured" }, 503);
  const object = await env.REPORTS.get(key);
  if (!object) return c.json({ error: "not found" }, 404);
  const headers = new Headers();
  headers.set("Content-Type", object.httpMetadata?.contentType ?? "application/pdf");
  headers.set("Content-Disposition", "inline");
  headers.set("Cache-Control", "private, max-age=300");
  return new Response(object.body, { headers });
});

/* ---------- Research (fund explorer) ---------- */

const DEMO_FUNDS = [
  { name: "HDFC Flexi Cap Fund — Regular Plan", category: "Flexi Cap", ter: 1.12, aumCr: null, cagr3: null, rank: null, of: null, beatPct: null, flag: null as string | null },
  { name: "Parag Parikh Flexi Cap Fund — Regular Plan", category: "Flexi Cap", ter: 1.0, aumCr: null, cagr3: null, rank: null, of: null, beatPct: null, flag: null },
  { name: "UTI Nifty 50 Index Fund — Regular Plan", category: "Large Cap Index", ter: 0.55, aumCr: null, cagr3: null, rank: null, of: null, beatPct: null, flag: null },
  { name: "HDFC Mid-Cap Opportunities Fund — Regular Plan", category: "Mid Cap", ter: 1.45, aumCr: null, cagr3: null, rank: null, of: null, beatPct: null, flag: null },
  { name: "ICICI Prudential Liquid Fund — Regular Plan", category: "Liquid", ter: 0.3, aumCr: null, cagr3: null, rank: null, of: null, beatPct: null, flag: null },
  { name: "Nippon India Small Cap Fund — Regular Plan", category: "Small Cap", ter: 1.53, aumCr: null, cagr3: null, rank: null, of: null, beatPct: null, flag: null },
  { name: "Axis Bluechip Fund — Regular Plan", category: "Large Cap", ter: 1.26, aumCr: null, cagr3: null, rank: null, of: null, beatPct: null, flag: null },
  { name: "Mirae Asset ELSS Tax Saver Fund — Regular Plan", category: "ELSS", ter: 1.42, aumCr: null, cagr3: null, rank: null, of: null, beatPct: null, flag: null },
];

function fundGroup(name: string, type: string): string {
  const n = name.toLowerCase();
  if (/global|international|overseas|world fund|us equity/i.test(n)) return "Global";
  if (/index|etf|nifty|sensex/i.test(n)) return "Index";
  if (type === "HYBRID (NC)" || type === "HYBRID (C)" || /hybrid|balanced|arbitrage|fund of funds|\bfof\b/i.test(n)) return "Hybrid";
  if (type === "LIQUID" || type === "OVERNIGHT" || /liquid|overnight|cash/i.test(n)) return "Cash & Liquid";
  if (type === "DEBT" || type === "GILT" || /bond|debt|gilt|income|duration/i.test(n)) return "Debt";
  return "Equity";
}

function fundCategory(name: string, type: string, group: string): string {
  if (group !== "Equity") return group === "Cash & Liquid" ? "Liquid" : group;
  const n = name.toLowerCase();
  if (type === "ELSS" || /elss|tax saver/i.test(n)) return "ELSS";
  if (/small cap/i.test(n)) return "Small Cap";
  if (/mid cap/i.test(n)) return "Mid Cap";
  if (/large & mid|large and mid/i.test(n)) return "Large & Mid";
  if (/flexi cap/i.test(n)) return "Flexi Cap";
  if (/multi cap/i.test(n)) return "Multi Cap";
  if (/large cap/i.test(n)) return "Large Cap";
  if (/value/i.test(n)) return "Value";
  if (/focused/i.test(n)) return "Focused";
  if (/sector|banking|financial services|pharma|technology|infra|energy|auto|consumption/i.test(n)) return "Sectoral";
  return "Equity";
}

app.get("/api/research/funds", async (c) => {
  const env = c.env as Env;
  const user = await requireUser(c);
  if (user instanceof Response) return user;
  if (demoEnabled(env)) return c.json({ demo: true, funds: DEMO_FUNDS });
  if (!configured(env)) return c.json({ error: "Backend not configured" }, 503);
  try {
    // Regular growth plans only from BSE SCHEME Master; DIRECT plans excluded.
    // category / expense_ratio are often null in the master, so classify from
    // scheme_type + scheme_name. Service-role read only.
    const master = await sbGet<any>(
      env,
      "bse_scheme_master",
      "select=scheme_code,scheme_name,scheme_type,category,expense_ratio&purchase_allowed=eq.true&scheme_plan=eq.NORMAL&is_sif=eq.false&scheme_name=ilike.*regular*&scheme_name=ilike.*growth*&limit=1000"
    );
    const seen = new Set<string>();
    const funds: any[] = [];
    for (const m of master) {
      const name = String(m.scheme_name ?? "");
      if (!/regular/i.test(name) || /\bdirect\b/i.test(name) || !/growth/i.test(name)) continue;
      if (seen.has(name)) continue;
      seen.add(name);
      const type = String(m.scheme_type ?? "");
      const group = fundGroup(name, type);
      funds.push({
        name,
        category: m.category || fundCategory(name, type, group),
        group,
        ter: m.expense_ratio != null ? Number(m.expense_ratio) : null,
        aumCr: null, cagr3: null,
        rank: null, of: null, beatPct: null,
        flag: null,
      });
    }
    // Even spread across the deduplicated master so all AMCs and categories appear.
    const selected = funds.length <= 120 ? funds : Array.from({ length: 120 }, (_, i) => funds[Math.floor((i * funds.length) / 120)]);
    return c.json({ demo: false, funds: selected });
  } catch {
    return c.json({ error: "Research data unavailable right now" }, 502);
  }
});

export default {
  fetch: app.fetch,
  async scheduled(_event: unknown, env: Env, ctx: { waitUntil: (p: Promise<unknown>) => void }) {
    // Weekly keep-alive so the free-tier Supabase project never pauses.
    if (env.SUPABASE_URL) {
      ctx.waitUntil(
        fetch(`${env.SUPABASE_URL}/rest/v1/`, { headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY ?? "" } }).catch(() => undefined)
      );
    }
  },
};
