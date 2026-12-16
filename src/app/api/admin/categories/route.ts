import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const DEFAULT_HIERARCHY: { parent: string; children: string[] }[] = [
  {
    parent: "Women",
    children: ["Kameez", "Shrug", "Abaya", "Shirt", "Kimono"],
  },
  {
    parent: "Men",
    children: ["Panjabi", "Polo T-Shirt", "Casual Shirt"],
  },
  {
    parent: "Kids",
    children: ["Girls Wear", "Boys Wear", "Festive Kids"],
  },
  {
    parent: "Bags",
    children: ["Tote Bags", "Clutches"],
  },
  {
    parent: "Jewellery",
    children: ["Earrings", "Necklaces"],
  },
];

const CreateCategorySchema = z.object({
  name: z.string().min(2).max(80),
  parentId: z.string().nullable().optional(),
});

function toSlug(val: string) {
  return val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  let categories = await prisma.category.findMany({
    where: { deletedAt: null },
    orderBy: [{ parentId: "asc" }, { name: "asc" }],
    include: {
      parent: { select: { id: true, name: true } },
      children: { select: { id: true, name: true } },
    },
  });

  const hasHierarchy = categories.some((c) => c.parentId !== null);
  const totalCount = await prisma.category.count();
  if (totalCount === 0 || !hasHierarchy) {
    for (const group of DEFAULT_HIERARCHY) {
      const parentCat = await prisma.category.upsert({
        where: { name: group.parent },
        update: {},
        create: { name: group.parent, slug: toSlug(group.parent) },
      });

      for (const childName of group.children) {
        const fullChildName = `${group.parent} / ${childName}`;
        await prisma.category.upsert({
          where: { name: fullChildName },
          update: { parentId: parentCat.id },
          create: {
            name: fullChildName,
            slug: toSlug(fullChildName),
            parentId: parentCat.id,
          },
        });
      }
    }

    categories = await prisma.category.findMany({
      where: { deletedAt: null },
      orderBy: [{ parentId: "asc" }, { name: "asc" }],
      include: {
        parent: { select: { id: true, name: true } },
        children: { select: { id: true, name: true } },
      },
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

    const rawName = parsed.data.name.trim();
    const parentId = parsed.data.parentId || null;

    let finalName = rawName;
    if (parentId) {
      const parent = await prisma.category.findUnique({ where: { id: parentId } });
      if (!parent) {
        return NextResponse.json({ error: "Parent category not found" }, { status: 404 });
      }
      if (!rawName.toLowerCase().startsWith(parent.name.toLowerCase())) {
        finalName = `${parent.name} / ${rawName}`;
      }
    }

    const category = await prisma.category.create({
      data: {
        name: finalName,
        slug: toSlug(finalName),
        parentId,
      },
      include: {
        parent: { select: { id: true, name: true } },
      },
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

  await prisma.category.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
  return NextResponse.json({ trashed: true });
}
