import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    }

    const body = await request.json();
    const { name, phone, address } = body;

    if (name !== undefined && (!name || typeof name !== "string")) {
      return NextResponse.json({ error: "Invalid name" }, { status: 400 });
    }

    const data: Record<string, string | null> = {};
    if (name !== undefined) data.name = name.trim();
    if (phone !== undefined) data.phone = phone.trim();
    if (address !== undefined) data.address = address.trim() || null;

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    const updated = await prisma.customer.update({
      where: { id: user.id },
      data,
    });

    return NextResponse.json({
      ok: true,
      customer: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        phone: updated.phone,
        address: updated.address,
      },
    });
  } catch (error) {
    console.error("Customer update error:", error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
