import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { HERO_SLIDES } from "@/data/homepage";

const CreateBannerSchema = z.object({
  prefix: z.string().default("UP TO"),
  headline: z.string().min(1),
  subHeadline: z.string().min(1),
  cta: z.string().min(1),
  link: z.string().default("/sale"),
  image: z.string().min(1),
});

const ToggleBannerSchema = z.object({
  id: z.string().min(1),
  active: z.boolean(),
});

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  let banners = await prisma.heroBanner.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
  });

  if (banners.length === 0) {
    for (let i = 0; i < HERO_SLIDES.length; i++) {
      const slide = HERO_SLIDES[i];
      await prisma.heroBanner.create({
        data: {
          prefix: slide.prefix,
          headline: slide.headline,
          subHeadline: slide.subHeadline,
          cta: slide.cta,
          link: "/sale",
          image: slide.image,
          active: true,
          sortOrder: i,
        },
      });
    }
    banners = await prisma.heroBanner.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
  }

  return NextResponse.json({ banners });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = CreateBannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid banner data", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const banner = await prisma.heroBanner.create({
      data: {
        prefix: parsed.data.prefix,
        headline: parsed.data.headline,
        subHeadline: parsed.data.subHeadline,
        cta: parsed.data.cta,
        link: parsed.data.link || "/sale",
        image: parsed.data.image,
        active: true,
      },
    });

    return NextResponse.json({ banner }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/banners error:", err);
    return NextResponse.json(
      { error: "Failed to create banner" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = ToggleBannerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const banner = await prisma.heroBanner.update({
    where: { id: parsed.data.id },
    data: { active: parsed.data.active },
  });

  return NextResponse.json({ banner });
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Banner id required" }, { status: 400 });
  }

  await prisma.heroBanner.delete({ where: { id } });
  return NextResponse.json({ deleted: true });
}
