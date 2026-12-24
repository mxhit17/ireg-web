import { ImageResponse } from "next/og";

import { LOGO_WHITE_PNG } from "./logo";

/**
 * GET /api/og?title&subtitle&kind — a 1200×630 IREG card used as the link-preview image for
 * pages that have no photo of their own (and as the site-wide default). Lives under /api so
 * the login middleware never redirects preview crawlers.
 *
 * Kept small and fast for WhatsApp, which silently drops previews whose image is heavy
 * (≈300 KB+) or slow: flat colours instead of gradients (PNG compresses them far better)
 * and an inlined logo (no network fetch while rendering).
 */
export const runtime = "nodejs";

const BRAND_NAVY = "#13285a";
const PRIMARY = "#0284c7";
const SLOGAN = "One stop property discussion platform for clients, investor, brokers and builders.";

const clamp = (v: string | null, max: number) => {
  const t = v?.replace(/\s+/g, " ").trim() ?? "";
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const title = clamp(searchParams.get("title"), 120) || "Indian Real Estate Guide";
  const subtitle = clamp(searchParams.get("subtitle"), 140) || (searchParams.get("title") ? "" : SLOGAN);
  const kind = clamp(searchParams.get("kind"), 30);
  const titleSize = title.length > 70 ? 54 : title.length > 40 ? 64 : 76;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: "white",
          backgroundColor: BRAND_NAVY,
          borderBottom: `14px solid ${PRIMARY}`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO_WHITE_PNG} width={120} height={70} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 30, fontWeight: 800 }}>Indian Real Estate Guide</div>
            <div style={{ fontSize: 22, color: "#bae6fd" }}>Real People. Real Reviews. Trusted Decisions.</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {kind && (
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                padding: "8px 20px",
                borderRadius: 999,
                backgroundColor: PRIMARY,
                fontSize: 24,
                fontWeight: 700,
                color: "#e0f2fe",
              }}
            >
              {kind}
            </div>
          )}
          <div style={{ fontSize: titleSize, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1.5 }}>{title}</div>
          {subtitle && <div style={{ fontSize: 30, color: "#cbd5e1", lineHeight: 1.3 }}>{subtitle}</div>}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
    },
  );
}
