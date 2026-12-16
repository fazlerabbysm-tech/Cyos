import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/autoSeed";
import { AUTH_COOKIE, signSessionToken } from "@/lib/auth";

const LoginSchema = z.object({
  phone: z.string().min(6),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Phone and password are required" },
        { status: 400 }
      );
    }

    const rawPhone = parsed.data.phone.trim().replace(/^\+/, "");
    const normalizedPhone = rawPhone.startsWith("01")
      ? `88${rawPhone}`
      : rawPhone;
    const { password } = parsed.data;
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ phone: normalizedPhone }, { phone: rawPhone }],
      },
    });

    if (!user || !user.passwordHash) {
      return NextResponse.json(
        { error: "Invalid phone or password" },
        { status: 401 }
      );
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid phone or password" },
        { status: 401 }
      );
    }

    const token = await signSessionToken({
      userId: user.id,
      phone: user.phone,
      role: user.role,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        country: user.country,
        district: user.district,
        address: user.address,
        role: user.role,
      },
    });

    res.cookies.set(AUTH_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
