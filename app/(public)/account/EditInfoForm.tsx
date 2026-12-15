"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  initialName: string;
  initialPhone: string;
  initialAddress: string;
}

export default function EditInfoForm({ initialName, initialPhone, initialAddress }: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState(initialAddress);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/customer", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, address }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to save");
      }
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        style={{ padding: "8px 16px", background: "transparent", color: "var(--brand-plum)", border: "1px solid var(--brand-plum)", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer" }}
      >
        Edit details
      </button>
    );
  }

  const inputStyle: React.CSSProperties = { width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid rgba(100,28,64,0.2)", fontSize: 14, color: "var(--brand-plum)", background: "white" };
  const labelStyle: React.CSSProperties = { display: "block", fontSize: 10, fontWeight: 800, color: "var(--brand-plum)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 12 }}>
      <div>
        <label style={labelStyle}>Name</label>
        <input style={inputStyle} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label style={labelStyle}>Phone</label>
        <input style={inputStyle} value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div>
        <label style={labelStyle}>Address</label>
        <input style={inputStyle} value={address} onChange={(e) => setAddress(e.target.value)} />
      </div>
      {error && <div style={{ fontSize: 12, color: "#dc2626", fontWeight: 600 }}>{error}</div>}
      <div style={{ display: "flex", gap: 8 }}>
        <button type="button" onClick={save} disabled={saving} style={{ padding: "10px 20px", background: "var(--brand-plum)", color: "white", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: saving ? "wait" : "pointer" }}>
          {saving ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={() => setEditing(false)} disabled={saving} style={{ padding: "10px 20px", background: "transparent", color: "var(--brand-plum)", border: "1px solid var(--brand-plum)", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
          Cancel
        </button>
      </div>
    </div>
  );
}
