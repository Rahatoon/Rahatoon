import { ImageResponse } from "next/og";
import { getProjectBySlug } from "@/content/manifest";
import { FOLDER_LABELS } from "@/lib/schema";
import { formatStatus, formatYearRange } from "@/lib/projectFacts";

// Reads the project manifest from disk, so this runs on Node rather than edge.
export const runtime = "nodejs";

const SIZE = { width: 1200, height: 630 };

/** The same eight point rosette as the menu bar mark, as an SVG path. */
function rosettePath(cx: number, cy: number, outer: number, inner: number): string {
  const points = Array.from({ length: 16 }, (_, k) => {
    const angle = -Math.PI / 2 + (k * Math.PI) / 8;
    const r = k % 2 === 0 ? outer : inner;
    return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
  });
  return `M ${points.join(" L ")} Z`;
}

export function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug");
  const project = slug ? getProjectBySlug(slug) : undefined;

  const title = project?.title ?? "Rahatoon";
  const subtitle = project?.subtitle ?? "Portfolio of Raha Khodabakhshi";
  const folder = project ? FOLDER_LABELS[project.folder] : "Immersive, code, brand, fashion";
  const meta = project
    ? `${formatYearRange(project)}  ·  ${formatStatus(project.status)}`
    : "";
  const role = project?.role ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(135deg, #0d3b39 0%, #123048 52%, #171a3d 100%)",
          color: "#f2f6f5",
          fontFamily: "sans-serif",
        }}
      >
        {/* Girih rosettes, echoing the wallpaper. */}
        <svg
          width={SIZE.width}
          height={SIZE.height}
          viewBox={`0 0 ${SIZE.width} ${SIZE.height}`}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {[
            [1050, 120, 190],
            [1160, 470, 150],
            [880, 560, 120],
          ].map(([cx, cy, r], index) => (
            <path
              key={index}
              d={rosettePath(cx as number, cy as number, r as number, (r as number) * 0.52)}
              fill="none"
              stroke="rgba(226,245,242,0.14)"
              strokeWidth="2"
            />
          ))}
        </svg>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="34" height="34" viewBox="0 0 24 24">
            <path d={rosettePath(12, 12, 11, 4.9)} fill="#7fd6c4" />
          </svg>
          <span
            style={{
              fontSize: 22,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "rgba(242,246,245,0.72)",
            }}
          >
            Rahatoon
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 880 }}>
          <span
            style={{
              fontSize: 22,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#7fd6c4",
              marginBottom: 18,
            }}
          >
            {folder}
          </span>
          <span style={{ fontSize: 82, lineHeight: 1.05, fontWeight: 700 }}>{title}</span>
          <span
            style={{
              fontSize: 30,
              lineHeight: 1.35,
              marginTop: 18,
              color: "rgba(242,246,245,0.78)",
            }}
          >
            {subtitle}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            fontSize: 22,
            color: "rgba(242,246,245,0.6)",
          }}
        >
          {role ? <span style={{ display: "flex" }}>{role}</span> : null}
          {meta ? <span style={{ display: "flex", marginLeft: "auto" }}>{meta}</span> : null}
        </div>
      </div>
    ),
    SIZE,
  );
}
