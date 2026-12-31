/**
 * Additional pre-UCC verification layer for client self-service onboarding.
 * Runs server-side (service-role) before any BSE UCC creation or mapping.
 * BSE performs its own checks too; these are our defensive gates on identity,
 * nomination, bank details and UCC uniqueness.
 */

export const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const PIN_RE = /^\d{6}$/;
const DOB_RE = /^\d{2}\/\d{2}\/\d{4}$/;

export type Check = { id: string; label: string; status: "pass" | "fail" | "review"; detail: string };

export function parseDateDDMMYYYY(s: string): Date | null {
  if (!DOB_RE.test(s)) return null;
  const [d, m, y] = s.split("/").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCDate() !== d || dt.getUTCMonth() !== m - 1 || dt.getUTCFullYear() !== y) return null;
  return dt;
}

export function runStpChecks(
  client: { id: string; name?: string; email?: string; pan?: string | null },
  d: any,
  extras: { existingPans?: string[]; existingCodes?: string[] } = {}
): { checks: Check[]; errors: string[]; reviews: string[] } {
  const checks: Check[] = [];
  const add = (id: string, label: string, ok: boolean, detail: string, review = false) =>
    checks.push({ id, label, status: !ok ? "fail" : review ? "review" : "pass", detail });

  // 1. Identity + PAN
  const panOk = PAN_RE.test(String(d.pan ?? "").toUpperCase());
  add("pan", "PAN format", panOk, panOk ? "Valid PAN structure" : "PAN must look like ABCDE1234F");
  const panMismatch = panOk && client.pan && String(client.pan).toUpperCase() !== String(d.pan).toUpperCase();
  add("pan_match", "PAN matches account", !panMismatch, panMismatch ? "PAN differs from your signup PAN" : "PAN matches your account");
  const dupPan = panOk && (extras.existingPans ?? []).some((p) => p.toUpperCase() === String(d.pan).toUpperCase());
  add("pan_unique", "PAN not already mapped", !dupPan, dupPan ? "This PAN is already linked to another client" : "No duplicate PAN found");

  const dob = parseDateDDMMYYYY(String(d.dob ?? ""));
  const age = dob ? Math.floor((Date.now() - dob.getTime()) / (365.25 * 24 * 3600 * 1000)) : null;
  add("dob", "Date of birth & age", age != null && age >= 18 && age <= 80,
    age == null ? "Enter DOB as DD/MM/YYYY" : age < 18 ? "UCC holder must be 18 or older" : age > 80 ? "Please confirm DOB with your adviser" : `Age ${age} · eligible`, age != null && age > 80);

  const taxStatus = String(d.tax_status ?? "");
  add("tax_status", "Residential status", ["01", "02"].includes(taxStatus),
    ["01", "02"].includes(taxStatus) ? "Individual / Minor" : "Only Individual (01) and Minor (02) are supported in self-service", !["01", "02"].includes(taxStatus));
  add("holding", "Holding nature", d.holding_nature === "SI", d.holding_nature === "SI" ? "Single holding" : "Joint / AS holdings need advisor review", d.holding_nature !== "SI");
  add("client_type", "Physical folio", !d.client_type || d.client_type === "P", "Physical mode only", Boolean(d.client_type && d.client_type !== "P"));

  // 2. Contact + address
  add("contact", "Email & mobile", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email ?? "")) && /^\d{10}$/.test(String(d.mobile ?? "")),
    "Contact details present");
  add("address", "Address & PIN", Boolean(String(d.address_1 ?? "").trim() && String(d.city ?? "").trim() && String(d.state_code ?? "").trim() && PIN_RE.test(String(d.pincode ?? ""))),
    "Address, city, state code and 6-digit PIN present");

  // 3. Bank details for UCC + mandate
  const ifscOk = IFSC_RE.test(String(d.ifsc ?? "").toUpperCase());
  add("bank", "Bank account & IFSC", /^\d{8,18}$/.test(String(d.account_no ?? "")) && ifscOk && ["SB", "CB", "NE", "NO"].includes(String(d.account_type ?? "")),
    "Account number, type and IFSC validated");

  // 4. Nomination (mandatory for physical single holdings)
  if (d.nomination_opt === "Y") {
    const nomPan = String(d.nominee_1_pan ?? "").toUpperCase();
    const minor = d.nominee_1_minor_flag === "Y";
    const pct = Number(d.nominee_1_percent);
    const nomOk = Boolean(
      String(d.nominee_1_name ?? "").trim() &&
      String(d.nominee_1_relationship ?? "").trim() &&
      Number.isFinite(pct) && pct > 0 && pct <= 100 &&
      (minor ? Boolean(String(d.nominee_1_guardian ?? "").trim() && parseDateDDMMYYYY(String(d.nominee_1_dob ?? ""))) : PAN_RE.test(nomPan))
    );
    add("nomination", "Nominee details", nomOk,
      nomOk ? `Nominee ${pct}%` : "Nominee name, relationship, share and PAN (or minor DOB + guardian) required");
  } else {
    add("nomination", "Nomination", false, "Nomination is mandatory for physical single holdings", true);
  }

  // 5. UCC collision guard
  const dupCode = (d.client_code ? [String(d.client_code)] : []).some((c) => (extras.existingCodes ?? []).includes(c));
  add("ucc_unique", "UCC not already mapped", !dupCode, dupCode ? "UCC already mapped to another client" : "No UCC collision");

  const errors = checks.filter((c) => c.status === "fail").map((c) => `${c.label}: ${c.detail}`);
  const reviews = checks.filter((c) => c.status === "review").map((c) => `${c.label}: ${c.detail}`);
  return { checks, errors, reviews };
}
