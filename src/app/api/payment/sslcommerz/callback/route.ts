import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

async function handleCallback(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "fail";
  const orderNumber = searchParams.get("order") || "";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (orderNumber) {
    if (status === "success") {
      await prisma.order.updateMany({
        where: { orderNumber },
        data: { paymentStatus: "paid", status: "confirmed" },
      });
    } else if (status === "fail" || status === "cancel") {
      await prisma.order.updateMany({
        where: { orderNumber },
        data: { paymentStatus: status === "cancel" ? "cancelled" : "failed" },
      });
    }
  }

  return NextResponse.redirect(
    `${appUrl}/checkout?status=${status}&order=${encodeURIComponent(orderNumber)}`
  );
}

export async function GET(req: NextRequest) {
  return handleCallback(req);
}

export async function POST(req: NextRequest) {
  return handleCallback(req);
}
