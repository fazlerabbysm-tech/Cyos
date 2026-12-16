import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const ProductPayloadSchema = z.object({
  title: z.string().min(2),
  priceBdt: z.number().int().min(1),
  salePriceBdt: z.number().int().min(1).nullable().optional(),
  sku: z.string().min(2),
  color: z.string().min(1),
  category: z.string().min(2),
  collection: z.enum(["new-arrival", "sale", "women", "men", "kids"]),
  image: z.string().min(1),
  description: z.string().min(5),
  sizes: z.array(z.string().min(1)).min(1),
});

const UpdateProductSchema = ProductPayloadSchema.extend({
  id: z.string().min(1),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
    include: { variants: true },
  });

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = ProductPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      title,
      priceBdt,
      salePriceBdt,
      sku,
      color,
      category,
      collection,
      image,
      description,
      sizes,
    } = parsed.data;

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        slug,
        title,
        description,
        priceBdt,
        salePriceBdt: salePriceBdt ?? null,
        sku,
        color,
        category,
        collection,
        image,
        gallery: [image],
        variants: {
          create: sizes.map((size) => ({
            size,
            sku: `${sku}-${size}`,
            stock: 20,
          })),
        },
      },
      include: { variants: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/products error:", err);
    return NextResponse.json(
      { error: "Failed to create product (SKU may already exist)" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = UpdateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product update data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      id,
      title,
      priceBdt,
      salePriceBdt,
      sku,
      color,
      category,
      collection,
      image,
      description,
      sizes,
    } = parsed.data;

    await prisma.productVariant.deleteMany({ where: { productId: id } });

    const product = await prisma.product.update({
      where: { id },
      data: {
        title,
        description,
        priceBdt,
        salePriceBdt: salePriceBdt ?? null,
        sku,
        color,
        category,
        collection,
        image,
        gallery: [image],
        variants: {
          create: sizes.map((size) => ({
            size,
            sku: `${sku}-${size}`,
            stock: 20,
          })),
        },
      },
      include: { variants: true },
    });

    return NextResponse.json({ product });
  } catch (err) {
    console.error("PATCH /api/admin/products error:", err);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Product id required" }, { status: 400 });
  }

  await prisma.product.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  return NextResponse.json({ trashed: true });
}
