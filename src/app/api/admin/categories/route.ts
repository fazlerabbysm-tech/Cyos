import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const DEFAULT_CATEGORIES = [
  "Women / Kameez",
  "Women / Shrug",
  "Women / Abaya",
  "Women / Shirt",
  "Women / Kimono",
  "Men / Panjabi",
  "Men / Shirt",
  "Kids / Festive",
  "Bags",
  "Jewellery",
];

const CreateCategorySchema = z.object({
  name: z.string().min(2).max(80),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  let categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
  });

  if (categories.length === 0) {
    for (const name of DEFAULT_CATEGORIES) {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      await prisma.category.upsert({
        where: { name },
        update: {},
        create: { name, slug },
      });
    }
    categories = await prisma.category.findMany({
      orderBy: { name: "asc" },
    });
  }

  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = CreateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Category name must be at least 2 characters" },
        { status: 400 }
      );
    }

    const name = parsed.data.name.trim();
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const category = await prisma.category.create({
      data: { name, slug },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/categories error:", err);
    return NextResponse.json(
      { error: "Category already exists" },
      { status: 409 }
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
    return NextResponse.json({ error: "Category id required" }, { status: 400 });
  }

  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
