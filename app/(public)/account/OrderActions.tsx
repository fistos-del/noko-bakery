"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  orderId: string;
  status: string;
  type: string;
  address: string | null;
}

const EDITABLE = ["PENDING", "CONFIRMED"];

export default function OrderActions({ orderId, status, type, address }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editingAddr, setEditingAddr] = useState(false);
  const [newAddr, setNewAddr] = useState(address || "");

  if (!EDITABLE.includes(status)) return null;

  const cancel = async () => {
    if (!confirm("Cancel this order?")) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to cancel");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setBusy(false);
    }
  };

  const saveAddr = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: newAddr }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to update address");
      }
      setEditingAddr(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ marginTop: 12 }}>
      {type === "DELIVERY" && editingAddr ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <input
            value={newAddr}
            onChange={(e) => setNewAddr(e.target.value)}
            placeholder="New delivery address"
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid rgba(100,28,64,0.2)", fontSize: 13, color: "var(--brand-plum)" }}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <button type="button" onClick={saveAddr} disabled={busy} style={{ padding: "8px 14px", background: "var(--brand-plum)", color: "white", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: busy ? "wait" : "pointer" }}>{busy ? "Saving..." : "Save address"}</button>
            <button type="button" onClick={() => setEditingAddr(false)} style={{ padding: "8px 14px", background: "transparent", color: "var(--brand-plum)", border: "1px solid var(--brand-plum)", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>Cancel</button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {type === "DELIVERY" && (
            <button type="button" onClick={() => setEditingAddr(true)} disabled={busy} style={{ padding: "8px 14px", background: "transparent", color: "var(--brand-plum)", border: "1px solid var(--brand-plum)", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: "pointer" }}>Change address</button>
          )}
          <button type="button" onClick={cancel} disabled={busy} style={{ padding: "8px 14px", background: "transparent", color: "#dc2626", border: "1px solid #dc2626", borderRadius: 8, fontSize: 12, fontWeight: 800, cursor: busy ? "wait" : "pointer" }}>{busy ? "Cancelling..." : "Cancel order"}</button>
        </div>
      )}
      {error && <div style={{ marginTop: 8, fontSize: 12, color: "#dc2626", fontWeight: 600 }}>{error}</div>}
    </div>
  );
}
