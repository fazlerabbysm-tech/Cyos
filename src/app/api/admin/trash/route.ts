import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const TrashActionSchema = z.object({
  type: z.enum(["product", "category", "order"]),
  id: z.string().min(1),
  action: z.enum(["restore", "permanent"]),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const [products, categories, orders] = await Promise.all([
    prisma.product.findMany({
      where: { deletedAt: { not: null } },
      orderBy: { deletedAt: "desc" },
    }),
    prisma.category.findMany({
      where: { deletedAt: { not: null } },
      orderBy: { deletedAt: "desc" },
    }),
    prisma.order.findMany({
      where: { deletedAt: { not: null } },
      orderBy: { deletedAt: "desc" },
      include: { items: true },
    }),
  ]);

  return NextResponse.json({ products, categories, orders });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = TrashActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid trash action" }, { status: 400 });
  }

  const { type, id, action } = parsed.data;

  if (type === "product") {
    if (action === "restore") {
      await prisma.product.update({ where: { id }, data: { deletedAt: null } });
    } else {
      await prisma.orderItem.deleteMany({ where: { productId: id } });
      await prisma.product.delete({ where: { id } });
    }
  } else if (type === "category") {
    if (action === "restore") {
      await prisma.category.update({ where: { id }, data: { deletedAt: null } });
    } else {
      await prisma.category.delete({ where: { id } });
    }
  } else if (type === "order") {
    if (action === "restore") {
      await prisma.order.update({ where: { id }, data: { deletedAt: null } });
    } else {
      await prisma.order.delete({ where: { id } });
    }
  }

  return NextResponse.json({ ok: true });
}
