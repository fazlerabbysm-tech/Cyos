export const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FACEBOOK_PIXEL_ID || "";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

export function trackFbEvent(
  eventName:
    | "PageView"
    | "ViewContent"
    | "AddToCart"
    | "InitiateCheckout"
    | "Purchase"
    | "Search",
  params?: Record<string, unknown>,
  eventId?: string
) {
  if (typeof window === "undefined") return;

  const id = eventId || `cyos_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  if (FB_PIXEL_ID && typeof window.fbq === "function") {
    if (params) {
      window.fbq("track", eventName, params, { eventID: id });
    } else {
      window.fbq("track", eventName, {}, { eventID: id });
    }
  }

  // Forward key conversion events to server-side Meta Conversions API (CAPI)
  if (
    eventName === "ViewContent" ||
    eventName === "AddToCart" ||
    eventName === "InitiateCheckout" ||
    eventName === "Purchase"
  ) {
    fetch("/api/pixel/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName,
        eventId: id,
        eventSourceUrl: window.location.href,
        customData: params ?? {},
      }),
    }).catch(() => {
      // Never block UI on analytics
    });
  }
}
