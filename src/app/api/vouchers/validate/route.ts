import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const VoucherSchema = z.object({
  code: z.string().min(2),
  subtotalBdt: z.number().int().min(0),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = VoucherSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid voucher request" }, { status: 400 });
    }

    const code = parsed.data.code.trim().toUpperCase();
    const voucher = await prisma.voucher.findUnique({ where: { code } });

    if (!voucher || !voucher.active) {
      return NextResponse.json({ error: "Invalid or expired voucher code" }, { status: 404 });
    }

    if (voucher.expiresAt && voucher.expiresAt < new Date()) {
      return NextResponse.json({ error: "This voucher has expired" }, { status: 400 });
    }

    if (parsed.data.subtotalBdt < voucher.minSpendBdt) {
      return NextResponse.json(
        { error: `Minimum spend of ৳${voucher.minSpendBdt} required for ${code}` },
        { status: 400 }
      );
    }

    const discountBdt = voucher.discountPercent
      ? Math.round((parsed.data.subtotalBdt * voucher.discountPercent) / 100)
      : voucher.discountBdt ?? 0;

    return NextResponse.json({
      valid: true,
      code: voucher.code,
      discountBdt,
    });
  } catch (err) {
    console.error("POST /api/vouchers/validate error:", err);
    return NextResponse.json({ error: "Failed to validate voucher" }, { status: 500 });
  }
}
