import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const CART_SESSION_COOKIE = "cyos_cart_session";

async function getCartIdentity() {
  const session = await getSessionUser();
  if (session) {
    return { userId: session.userId, sessionId: null as string | null, isNewSession: false };
  }
  const cookieStore = await cookies();
  let sessionId = cookieStore.get(CART_SESSION_COOKIE)?.value || null;
  let isNewSession = false;
  if (!sessionId) {
    sessionId = `guest_${crypto.randomUUID()}`;
    isNewSession = true;
  }
  return { userId: null as string | null, sessionId, isNewSession };
}

const AddCartSchema = z.object({
  productId: z.string().optional(),
  slug: z.string().optional(),
  size: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
});

const UpdateCartSchema = z.object({
  itemId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export async function GET() {
  try {
    const { userId, sessionId } = await getCartIdentity();
    if (!userId && !sessionId) {
      return NextResponse.json({ items: [], count: 0, subtotalBdt: 0 });
    }

    const items = await prisma.cartItem.findMany({
      where: userId ? { userId } : { sessionId: sessionId! },
      include: { product: true },
      orderBy: { createdAt: "desc" },
    });

    const count = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotalBdt = items.reduce(
      (acc, i) => acc + (i.product.salePriceBdt ?? i.product.priceBdt) * i.quantity,
      0
    );

    return NextResponse.json({ items, count, subtotalBdt });
  } catch (err) {
    console.error("GET /api/cart error:", err);
    return NextResponse.json({ error: "Failed to load cart" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = AddCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cart item" }, { status: 400 });
    }

    const { productId, slug, size, quantity } = parsed.data;
    const product = productId
      ? await prisma.product.findUnique({ where: { id: productId } })
      : slug
      ? await prisma.product.findUnique({ where: { slug } })
      : null;

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const { userId, sessionId, isNewSession } = await getCartIdentity();

    const existing = await prisma.cartItem.findFirst({
      where: {
        ...(userId ? { userId } : { sessionId: sessionId! }),
        productId: product.id,
        size,
      },
    });

    const item = existing
      ? await prisma.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + quantity },
          include: { product: true },
        })
      : await prisma.cartItem.create({
          data: {
            userId,
            sessionId: userId ? null : sessionId,
            productId: product.id,
            size,
            quantity,
          },
          include: { product: true },
        });

    const res = NextResponse.json({ item }, { status: 201 });
    if (isNewSession && sessionId) {
      res.cookies.set(CART_SESSION_COOKIE, sessionId, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });
    }
    return res;
  } catch (err) {
    console.error("POST /api/cart error:", err);
    return NextResponse.json({ error: "Failed to add to cart" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = UpdateCartSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }

    const { userId, sessionId } = await getCartIdentity();
    const existing = await prisma.cartItem.findFirst({
      where: {
        id: parsed.data.itemId,
        ...(userId ? { userId } : { sessionId: sessionId ?? "" }),
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Cart item not found" }, { status: 404 });
    }

    const item = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: parsed.data.quantity },
      include: { product: true },
    });

    return NextResponse.json({ item });
  } catch (err) {
    console.error("PATCH /api/cart error:", err);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const itemId = searchParams.get("itemId");
    const { userId, sessionId } = await getCartIdentity();

    if (itemId) {
      await prisma.cartItem.deleteMany({
        where: {
          id: itemId,
          ...(userId ? { userId } : { sessionId: sessionId ?? "" }),
        },
      });
    } else {
      await prisma.cartItem.deleteMany({
        where: userId ? { userId } : { sessionId: sessionId ?? "" },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/cart error:", err);
    return NextResponse.json({ error: "Failed to delete cart item" }, { status: 500 });
  }
}
