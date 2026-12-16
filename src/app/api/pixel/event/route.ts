import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";

const PixelEventSchema = z.object({
  eventName: z.enum([
    "PageView",
    "ViewContent",
    "AddToCart",
    "InitiateCheckout",
    "Purchase",
    "Search",
  ]),
  eventId: z.string().min(1),
  eventSourceUrl: z.string().optional(),
  customData: z.record(z.string(), z.unknown()).optional(),
  userData: z
    .object({
      email: z.string().email().optional(),
      phone: z.string().optional(),
    })
    .optional(),
});

function sha256(value: string) {
  return crypto
    .createHash("sha256")
    .update(value.trim().toLowerCase())
    .digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = PixelEventSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid pixel event payload" },
        { status: 400 }
      );
    }

    const pixelId = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID;
    const accessToken = process.env.FACEBOOK_CAPI_ACCESS_TOKEN;

    if (!pixelId || !accessToken) {
      return NextResponse.json({
        ok: true,
        skipped: true,
        reason: "Meta Pixel ID or CAPI Access Token not configured",
      });
    }

    const { eventName, eventId, eventSourceUrl, customData, userData } =
      parsed.data;

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
    const clientUserAgent = req.headers.get("user-agent") || undefined;

    const payload = {
      data: [
        {
          event_name: eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,
          action_source: "website",
          event_source_url: eventSourceUrl,
          user_data: {
            client_ip_address: clientIp,
            client_user_agent: clientUserAgent,
            ...(userData?.email ? { em: [sha256(userData.email)] } : {}),
            ...(userData?.phone ? { ph: [sha256(userData.phone)] } : {}),
          },
          custom_data: {
            currency: "BDT",
            ...customData,
          },
        },
      ],
    };

    const metaRes = await fetch(
      `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${accessToken}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    const metaJson = await metaRes.json();
    return NextResponse.json({ ok: metaRes.ok, meta: metaJson });
  } catch (err) {
    console.error("Facebook CAPI error:", err);
    return NextResponse.json(
      { error: "Failed to process pixel event" },
      { status: 500 }
    );
  }
}
