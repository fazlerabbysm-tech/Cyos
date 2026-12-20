import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/autoSeed";

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const collection = searchParams.get("collection");
    const category = searchParams.get("category");
    const q = searchParams.get("q");
    const sort = searchParams.get("sort");
    const limit = Number(searchParams.get("limit") || 50);

    const where: Record<string, unknown> = {
      deletedAt: null,
    };

    if (collection) {
      where.collection = { equals: collection, mode: "insensitive" };
    }

    if (category && category.toLowerCase() !== "all") {
      where.category = { contains: category, mode: "insensitive" };
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
        { color: { contains: q, mode: "insensitive" } },
        { sku: { contains: q, mode: "insensitive" } },
        { collection: { contains: q, mode: "insensitive" } },
      ];
    }

    const orderBy =
      sort === "price-asc"
        ? { priceBdt: "asc" as const }
        : sort === "price-desc"
        ? { priceBdt: "desc" as const }
        : { createdAt: "desc" as const };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      take: Math.min(limit, 100),
      include: {
        variants: {
          orderBy: { size: "asc" },
        },
      },
    });

    return NextResponse.json({ products, count: products.length });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json(
      { error: "Failed to load products" },
      { status: 500 }
    );
  }
}
