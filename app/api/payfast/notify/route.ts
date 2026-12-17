import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import PayFast from "@rhucodes/payfast-sdk";

function getPayFast() {
  return new PayFast({
    merchantId: process.env.PAYFAST_MERCHANT_ID!,
    merchantKey: process.env.PAYFAST_MERCHANT_KEY!,
    passphrase: process.env.PAYFAST_PASSPHRASE,
    sandbox: process.env.PAYFAST_SANDBOX === "true",
  });
}

export async function POST(request: NextRequest) {
  try {
    const payfast = getPayFast(); // Lazy initialization
    const formData = await request.formData();
    const payload: Record<string, string> = {};
    formData.forEach((value, key) => {
      payload[key] = value.toString();
    });

    // ✅ Correct method is verify, not validate
    const result = await payfast.itn.verify(payload, request.ip || "");
    if (!result.valid) {
      console.error("ITN validation failed:", result.error);
      return new NextResponse("Invalid", { status: 400 });
    }

    if (payload.payment_status !== "COMPLETE") {
      return new NextResponse("OK", { status: 200 });
    }

    const orderId = payload.m_payment_id;
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return new NextResponse("Order not found", { status: 404 });
    }

    if (order.paymentStatus === "PAID") {
      return new NextResponse("Already paid", { status: 200 });
    }

    const paidAmount = parseFloat(payload.amount_gross || "0");
    if (Math.abs(paidAmount - order.total) > 0.01) {
      console.error("Amount mismatch:", paidAmount, "vs", order.total);
      return new NextResponse("Amount mismatch", { status: 400 });
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { paymentStatus: "PAID", status: "CONFIRMED" },
    });

    return new NextResponse("OK", { status: 200 });
  } catch (error) {
    console.error("ITN handler error:", error);
    return new NextResponse("OK", { status: 200 });
  }
}
