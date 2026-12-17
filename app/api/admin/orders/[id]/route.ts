import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import PayFast from "@rhucodes/payfast-sdk";

function getPayFast() {
  return new PayFast({
    merchantId: process.env.PAYFAST_MERCHANT_ID!,
    merchantKey: process.env.PAYFAST_MERCHANT_KEY!,
    passphrase: process.env.PAYFAST_PASSPHRASE,
    sandbox: process.env.PAYFAST_SANDBOX === "true",
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const payfast = getPayFast();
    const { method } = await request.json();
    if (!["CARD", "EFT", "QR"].includes(method)) {
      return NextResponse.json(
        { error: "Invalid payment method" },
        { status: 400 },
      );
    }

    const order = await prisma.order.findUnique({ where: { id: params.id } });
    if (!order)
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.paymentStatus === "PAID") {
      return NextResponse.json({ error: "Already paid" }, { status: 400 });
    }

    const paymentUrl = payfast.payments.generatePaymentUrl({
      amount: order.total.toFixed(2),
      item_name: `Noko Bakery Order ${order.orderNumber}`,
      item_description: `Order ${order.orderNumber}`,
      m_payment_id: order.id,
      email_address: order.guestEmail || "customer@noko.co.za",
      name_first: order.guestName?.split(" ")[0] || "Customer",
      name_last: order.guestName?.split(" ").slice(1).join(" ") || "",
      return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/track/${order.id}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/checkout/pay/${order.id}`,
      notify_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/payfast/notify`,
    });

    await prisma.order.update({
      where: { id: params.id },
      data: { paymentMethod: method },
    });

    return NextResponse.json({ paymentUrl });
  } catch (error) {
    console.error("Payment initiation error:", error);
    return NextResponse.json({ error: "Payment failed" }, { status: 500 });
  }
}
