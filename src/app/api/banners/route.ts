import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HERO_SLIDES } from "@/data/homepage";

export async function GET(_req: NextRequest) {
  try {
    let banners = await prisma.heroBanner.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });

    const totalCount = await prisma.heroBanner.count();
    if (totalCount === 0) {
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
        where: { active: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      });
    }

    return NextResponse.json({ banners });
  } catch (err) {
    console.error("GET /api/banners error:", err);
    return NextResponse.json({ banners: HERO_SLIDES });
  }
}
