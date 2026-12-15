import { prisma } from "@/lib/prisma";
import Link from "next/link";
import EditInfoForm from "./EditInfoForm";
import OrderActions from "./OrderActions";

interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string | null;
}

export default async function AccountDashboard({ user }: { user: User }) {
  const orders = await prisma.order.findMany({
    where: { customerId: user.id },
    include: { items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
  });

  const statusColor: Record<string, { bg: string; fg: string }> = {
    PENDING: { bg: "#fef3c7", fg: "#92400e" },
    CONFIRMED: { bg: "#dbeafe", fg: "#1e40af" },
    BAKING: { bg: "#ffedd5", fg: "#9a3412" },
    READY: { bg: "#dcfce7", fg: "#166534" },
    OUT_FOR_DELIVERY: { bg: "#e0e7ff", fg: "#3730a3" },
    DELIVERED: { bg: "#dcfce7", fg: "#166534" },
    CANCELLED: { bg: "#fee2e2", fg: "#991b1b" },
  };
  const payColor: Record<string, { bg: string; fg: string }> = {
    PAID: { bg: "#dcfce7", fg: "#166534" },
    PENDING: { bg: "#fef3c7", fg: "#92400e" },
    FAILED: { bg: "#fee2e2", fg: "#991b1b" },
  };

  return (
    <div style={{ background: "var(--brand-muted)", minHeight: "100vh", paddingTop: 120, paddingBottom: 80 }}>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px" }}>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <h1 style={{ fontSize: 32, fontWeight: 900, color: "var(--brand-plum)", margin: 0 }}>My Account</h1>
          <Link href="/account/subscriptions" style={{ fontSize: 13, color: "var(--brand-plum)", fontWeight: 800, textDecoration: "underline" }}>My subscriptions →</Link>
        </div>

        {/* Personal info */}
        <div style={{ background: "white", padding: 28, borderRadius: 16, boxShadow: "0 4px 12px rgba(100,28,64,0.05)", marginBottom: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 900, color: "var(--brand-plum)", marginBottom: 12 }}>Personal info</h2>
              <div style={{ fontSize: 14, color: "var(--brand-plum)", display: "flex", flexDirection: "column", gap: 4 }}>
                <div><strong>Name:</strong> {user.name}</div>
                <div><strong>Email:</strong> {user.email}</div>
                <div><strong>Phone:</strong> {user.phone}</div>
                <div><strong>Address:</strong> {user.address || "—"}</div>
              </div>
            </div>
            <EditInfoForm initialName={user.name} initialPhone={user.phone} initialAddress={user.address || ""} />
          </div>
        </div>

        {/* Orders */}
        <div style={{ background: "white", padding: 28, borderRadius: 16, boxShadow: "0 4px 12px rgba(100,28,64,0.05)" }}>
          <h2 style={{ fontSize: 18, fontWeight: 900, color: "var(--brand-plum)", marginBottom: 16 }}>My orders</h2>

          {orders.length === 0 ? (
            <p style={{ fontSize: 14, color: "var(--brand-plum)", opacity: 0.8 }}>
              You have no orders yet.{" "}
              <Link href="/shop" style={{ fontWeight: 800, textDecoration: "underline", color: "var(--brand-plum)" }}>Browse the shop →</Link>
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {orders.map((o) => {
                const sc = statusColor[o.status] || { bg: "#eee", fg: "#333" };
                const pc = payColor[o.paymentStatus] || { bg: "#eee", fg: "#333" };
                return (
                  <div key={o.id} style={{ border: "1px solid #eee", borderRadius: 12, padding: 18 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
                      <div>
                        <Link href={`/track/${o.id}`} style={{ fontWeight: 900, color: "var(--brand-plum)", fontSize: 15, textDecoration: "underline" }}>
                          {o.orderNumber}
                        </Link>
                        <span style={{ fontSize: 12, color: "var(--brand-plum)", opacity: 0.7, marginLeft: 10 }}>
                          {new Date(o.createdAt).toLocaleDateString("en-ZA")}
                        </span>
                      </div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        <span style={{ padding: "3px 9px", borderRadius: 4, fontSize: 10, fontWeight: 800, background: sc.bg, color: sc.fg }}>{o.status}</span>
                        <span style={{ padding: "3px 9px", borderRadius: 4, fontSize: 10, fontWeight: 800, background: pc.bg, color: pc.fg }}>{o.paymentStatus}</span>
                      </div>
                    </div>

                    <div style={{ fontSize: 13, color: "var(--brand-plum)", marginBottom: 8 }}>
                      {o.items.map((it) => `${it.quantity}× ${it.product.name}`).join(", ")}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--brand-plum)" }}>
                      <span>
                        {o.type === "DELIVERY"
                          ? `Delivery${o.deliveryDate ? ` · ${new Date(o.deliveryDate).toLocaleDateString("en-ZA")}` : ""}`
                          : "Collection"}
                        {o.address ? ` · ${o.address}` : ""}
                      </span>
                      <strong>R {o.total.toFixed(2)}</strong>
                    </div>

                    <OrderActions orderId={o.id} status={o.status} type={o.type} address={o.address} />
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
