import { ImageResponse } from "next/og";

/**
 * GET /api/og?title&subtitle&kind — a 1200×630 IREG card used as the link-preview image for
 * pages that have no photo of their own (and as the site-wide default). Lives under /api so
 * the login middleware never redirects preview crawlers.
 */
export const runtime = "nodejs";

const BRAND_NAVY = "#13285a";
const PRIMARY = "#0284c7";
const SLOGAN = "One stop property discussion for clients, investors, brokers and builders.";

let logoCache: Promise<string | null> | null = null;

/** The white IREG mark from /public, inlined (fetched once per server instance). */
function loadLogo(origin: string) {
  logoCache ??= fetch(new URL("/brand/ireg-mark-white.png", origin))
    .then(async (r) => (r.ok ? `data:image/png;base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}` : null))
    .catch(() => null)
    .then((v) => {
      if (!v) logoCache = null; // try again next time
      return v;
    });
  return logoCache;
}

const clamp = (v: string | null, max: number) => {
  const t = v?.replace(/\s+/g, " ").trim() ?? "";
  return t.length > max ? `${t.slice(0, max - 1)}…` : t;
};

export async function GET(req: Request) {
  const { searchParams, origin } = new URL(req.url);
  const title = clamp(searchParams.get("title"), 120) || "Indian Real Estate Guide";
  const subtitle = clamp(searchParams.get("subtitle"), 140) || (searchParams.get("title") ? "" : SLOGAN);
  const kind = clamp(searchParams.get("kind"), 30);
  const logo = await loadLogo(origin);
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
          backgroundImage: `radial-gradient(circle at 85% 15%, ${PRIMARY} 0%, rgba(2,132,199,0) 55%), linear-gradient(135deg, ${BRAND_NAVY} 0%, #0b1a3d 100%)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} width={120} height={70} alt="" />
          ) : (
            <div style={{ fontSize: 48, fontWeight: 800, letterSpacing: -1 }}>IREG</div>
          )}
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
                backgroundColor: "rgba(255,255,255,0.14)",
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
