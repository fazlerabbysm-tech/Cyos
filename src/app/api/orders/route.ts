import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const CreateOrderSchema = z.object({
  customerName: z.string().min(2),
  customerPhone: z.string().min(10),
  district: z.string().min(2),
  address: z.string().min(4),
  paymentMethod: z.enum(["COD", "SSLCOMMERZ"]).default("COD"),
  voucherCode: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.string(),
        size: z.string(),
        quantity: z.number().int().min(1),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const session = await getSessionUser();
    const {
      customerName,
      customerPhone,
      district,
      address,
      paymentMethod,
      voucherCode,
      items,
    } = parsed.data;

    const productIds = items.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (dbProducts.length === 0) {
      return NextResponse.json(
        { error: "No valid products found" },
        { status: 400 }
      );
    }

    let subtotalBdt = 0;
    const orderItemsData = items.map((item) => {
      const prod = dbProducts.find((p) => p.id === item.productId);
      if (!prod) {
        throw new Error(`Product ${item.productId} not found`);
      }
      const unitPrice = prod.salePriceBdt ?? prod.priceBdt;
      subtotalBdt += unitPrice * item.quantity;
      return {
        productId: prod.id,
        title: prod.title,
        size: item.size,
        quantity: item.quantity,
        priceBdt: unitPrice,
      };
    });

    // Free delivery at >= 3000 BDT, otherwise 60 BDT in Dhaka / 120 BDT outside Dhaka
    const deliveryBdt =
      subtotalBdt >= 3000
        ? 0
        : district.toLowerCase() === "dhaka"
        ? 60
        : 120;

    let discountBdt = 0;
    if (voucherCode) {
      const voucher = await prisma.voucher.findUnique({
        where: { code: voucherCode.trim().toUpperCase() },
      });
      if (voucher && voucher.active && subtotalBdt >= voucher.minSpendBdt) {
        if (voucher.discountPercent) {
          discountBdt = Math.round((subtotalBdt * voucher.discountPercent) / 100);
        } else if (voucher.discountBdt) {
          discountBdt = voucher.discountBdt;
        }
      }
    }

    const totalBdt = Math.max(subtotalBdt + deliveryBdt - discountBdt, 0);
    const orderNumber = `CYOS-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: session?.userId ?? null,
        customerName,
        customerPhone,
        district,
        address,
        subtotalBdt,
        deliveryBdt,
        discountBdt,
        totalBdt,
        paymentMethod,
        paymentStatus: "pending",
        status: "pending",
        items: {
          create: orderItemsData,
        },
      },
      include: { items: true },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}
