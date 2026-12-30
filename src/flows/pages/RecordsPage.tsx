import { useState } from "react";
import {
  Badge, Button, Card, Icon, InfoBanner, KvRows, PanelHead, StatCard, StatusBadge,
  Table, PageHeader,
} from "../../components";
import { documents, investor, sips, taxLots } from "../data";
import { uploadDocument, fetchDocumentUrl, fetchReportUrl } from "../../lib/api";

export function TaxPage() {
  const fy2627 = taxLots.filter((l) => l.fy === "2026-27");
  const lt = fy2627.filter((l) => l.term === "LT").reduce((s, l) => s + parseInt(l.gain.replace(/[^0-9]/g, "")), 0);
  const st = fy2627.filter((l) => l.term === "ST").reduce((s, l) => s + parseInt(l.gain.replace(/[^0-9]/g, "")), 0);

  return (
    <div>
      <PageHeader title="Tax & gains" actions={<Button variant="secondary" size="sm" icon={Icon.download({ size: 14 })}>Export FY summary</Button>} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(225px, 1fr))", gap: 12 }} className="kw-stats">
        <StatCard icon={Icon.percent({ size: 16 })} label="LTCG taxable · FY 2026-27" value={`₹${lt.toLocaleString("en-IN")}`} deltaLabel="112A tracked" />
        <StatCard icon={Icon.clock({ size: 16 })} label="STCG taxable · FY 2026-27" value={`₹${st.toLocaleString("en-IN")}`} tint="amber" deltaLabel="at applicable rates" />
        <StatCard icon={Icon.file({ size: 16 })} label="Realised lots" value={String(taxLots.length)} tint="paper" deltaLabel="across 2 financial years" />
        <StatCard icon={Icon.gem({ size: 16 })} label="LTCG exemption used" value="₹78,000" tint="slate" deltaLabel="of ₹1,25,000 limit" />
      </div>

      <Card pad={false} style={{ overflow: "hidden", marginTop: 12 }}>
        <div style={{ padding: "18px 20px 10px" }}>
          <PanelHead title="Realised lots" />
        </div>
        <Table>
          <thead><tr><th>Scheme</th><th>FY</th><th>Sell date</th><th>Term</th><th className="r">Sell value</th><th className="r">Taxable gain</th></tr></thead>
          <tbody>
            {taxLots.map((l) => (
              <tr key={l.scheme + l.date}>
                <td style={{ fontWeight: 500, fontSize: 12.5 }}>{l.scheme}</td>
                <td className="muted num">{l.fy}</td>
                <td className="muted">{l.date}</td>
                <td><Badge tone={l.term === "LT" ? "lime" : "amber"}>{l.term}</Badge></td>
                <td className="r num muted">{l.sell}</td>
                <td className="r num"><strong>{l.gain}</strong></td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
      <div style={{ marginTop: 12 }}>
        <InfoBanner>Figures are as imported from your capital-gains statement (Section 112A grandfathering already applied there). Confirm with your CA before filing — this console is not tax advice.</InfoBanner>
      </div>
    </div>
  );
}

const DOC_KIND_LABEL: Record<string, string> = { pan_card: "PAN card", aadhaar: "Aadhaar", bank_proof: "Bank proof" };

export function DocumentsPage() {
  const [extraDocs, setExtraDocs] = useState<any[]>([]);
  const allDocs = [...extraDocs, ...documents];
  return (
    <div>
      <PageHeader title="Documents" actions={
        <label style={{ display: "inline-flex" }}>
          <input
            type="file" accept=".pdf,image/*" style={{ display: "none" }} aria-label="Upload document"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              void uploadDocument(f, "pan_card")
                .then(() => setExtraDocs((prev) => [{ name: DOC_KIND_LABEL.pan_card, file: f.name, date: "Today", status: "Uploaded" }, ...prev]))
                .catch(() => undefined);
            }}
          />
          <Button size="sm" icon={Icon.plus({ size: 14 })} onClick={(e) => { e.preventDefault(); (e.currentTarget.parentElement?.querySelector("input") as HTMLInputElement | null)?.click(); }}>Upload document</Button>
        </label>
      } />
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }} className="kw-charts">
        <Card pad={false} style={{ overflow: "hidden" }}>
          <div style={{ padding: "18px 20px 10px" }}>
            <PanelHead title="Document vault" />
          </div>
          <Table>
            <thead><tr><th>Document</th><th>File</th><th>Uploaded</th><th>Status</th><th /></tr></thead>
            <tbody>
              {allDocs.map((d: any) => (
                <tr key={d.name}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 32, height: 32, borderRadius: 8, background: "var(--lime-soft)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {Icon.file({ size: 15 })}
                      </span>
                      <span style={{ fontWeight: 500, fontSize: 12.5 }}>{d.name}</span>
                    </div>
                  </td>
                  <td className="muted">{d.file}</td>
                  <td className="muted">{d.date}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td className="r"><Button variant="ghost" size="sm" icon={Icon.eye({ size: 14 })} onClick={() => { void fetchDocumentUrl((d as any).id).then((u) => { if (u) window.open(u, "_blank"); }); }}>View</Button></td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Card>
            <PanelHead title="Nomination" />
            <KvRows rows={[
              { label: "PAN on file", value: investor.pan || "Not on file" },
              { label: "Nominee record", value: "Held by your adviser / AMC" },
            ]} />
          </Card>
          <Card>
            <PanelHead title="Bank mandate" />
            <KvRows rows={[
              { label: "BSE UCC", value: investor.bseClientCode || "Not on file" },
              { label: "Active SIPs", value: sips.length ? `${sips.length} · ₹${sips.reduce((s, sp) => s + sp.monthly, 0).toLocaleString("en-IN")}/mo` : "None" },
              { label: "Bank account", value: "Not stored in console" },
            ]} />
            <div style={{ marginTop: 14 }}>
              <Badge tone={sips.length ? "lime" : "neutral"}>{sips.length ? "SIPs registered" : "No SIP mandate"}</Badge>
            </div>
          </Card>
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <InfoBanner>No bank login. No SMS reading. Documents stay in the encrypted vault — this console only ever shows you your own records.</InfoBanner>
      </div>
    </div>
  );
}
