import { useState } from "react";
import {
  Button, Card, Field, Icon, Input, PanelHead, PageHeader, Switch,
} from "../../components";
import { investor } from "../data";

function ToggleRow({ icon, label, desc, value, onChange }: {
  icon: React.ReactNode; label: string; desc: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "13px 0", borderBottom: "1px solid var(--line)" }}>
      <span style={{ width: 36, height: 36, borderRadius: 9, background: "var(--lime-soft)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {icon}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 500 }}>{label}</div>
        <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 1 }}>{desc}</div>
      </div>
      <Switch checked={value} onChange={onChange} label={label} />
    </div>
  );
}

export default function SettingsPage() {
  const [notif, setNotif] = useState(true);
  const [whatsapp, setWhatsapp] = useState(false);
  const [spend, setSpend] = useState(true);
  const [sharing, setSharing] = useState(true);

  return (
    <div style={{ maxWidth: 820 }}>
      <PageHeader title="Settings" />

      <Card>
        <PanelHead title="Profile" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16 }} className="kw-tables">
          <Field label="Full name"><Input defaultValue={investor.name} /></Field>
          <Field label="Email"><Input defaultValue={investor.email} /></Field>
          <Field label="Phone"><Input defaultValue={investor.phone} /></Field>
          <Field label="Distributor"><Input defaultValue="KaliWealth distribution desk" /></Field>
        </div>
        <div style={{ marginTop: 18 }}>
          <Button size="sm">Save changes</Button>
        </div>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <PanelHead title="Preferences" />
        <ToggleRow icon={Icon.bell({ size: 16 })} label="Push notifications" desc="SIP debits, authorisations and monthly reports" value={notif} onChange={setNotif} />
        <ToggleRow icon={Icon.repeat({ size: 16 })} label="WhatsApp reminders" desc="Opt-in only — renewal and SIP nudges on WhatsApp" value={whatsapp} onChange={setWhatsapp} />
        <ToggleRow icon={Icon.chart({ size: 16 })} label="Spend tracking" desc="On-device detection from bank/UPI alerts. Raw messages never leave your phone" value={spend} onChange={setSpend} />
        <div style={{ borderBottom: "none" }}>
          <ToggleRow icon={Icon.folder({ size: 16 })} label="Household sharing" desc="Invited members can see renewals and reports" value={sharing} onChange={setSharing} />
        </div>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <PanelHead title="Security" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 16, maxWidth: 560 }} className="kw-tables">
          <Field label="Current password"><Input type="password" placeholder="••••••••" /></Field>
          <Field label="New password"><Input type="password" placeholder="8+ characters" /></Field>
        </div>
        <div style={{ marginTop: 16 }}>
          <Button variant="secondary" size="sm">Update password</Button>
        </div>
      </Card>

      <Card style={{ marginTop: 12, borderColor: "#f0c9c2", background: "#fdf6f4" }}>
        <PanelHead title="Danger zone" />
        <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.6, maxWidth: "58ch" }}>
          Delete this account and all locally stored console data. Hosted account deletion (with KaliWealth confirmation) arrives with the backend.
        </p>
        <div style={{ marginTop: 14 }}>
          <Button variant="secondary" size="sm">Delete account…</Button>
        </div>
      </Card>

      <p className="mono" style={{ fontSize: 11, color: "var(--faint)", textAlign: "center", marginTop: 24 }}>
        KaliWealth · Investor console preview
      </p>
    </div>
  );
}
