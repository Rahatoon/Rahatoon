import { ImageResponse } from "next/og";
import { getProjectBySlug } from "@/content/manifest";
import { FOLDER_LABELS } from "@/lib/schema";
import { formatStatus, formatYearRange } from "@/lib/projectFacts";

// Reads the project manifest from disk, so this runs on Node rather than edge.
export const runtime = "nodejs";

const SIZE = { width: 1200, height: 630 };

/** The window mark, matching the menu bar and the favicon. */
const MARK_PATH =
  "M6.6 3h10.8a3.6 3.6 0 0 1 3.6 3.6v10.8a3.6 3.6 0 0 1-3.6 3.6H6.6a3.6 3.6 0 0 1-3.6-3.6V6.6A3.6 3.6 0 0 1 6.6 3ZM7 8.6h10a1.4 1.4 0 0 1 1.4 1.4v6.6a1.4 1.4 0 0 1-1.4 1.4H7a1.4 1.4 0 0 1-1.4-1.4V10A1.4 1.4 0 0 1 7 8.6Z";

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
          background: "linear-gradient(135deg, #0a0f26 0%, #132048 50%, #221a44 100%)",
          color: "#f2f6f5",
          fontFamily: "sans-serif",
        }}
      >
        {/* Soft blooms, echoing the wallpaper. */}
        <div
          style={{
            position: "absolute",
            top: -160,
            right: -140,
            width: 720,
            height: 720,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(122,69,200,0.45) 0%, rgba(122,69,200,0) 68%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -220,
            left: -120,
            width: 760,
            height: 760,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(47,111,208,0.42) 0%, rgba(47,111,208,0) 68%)",
          }}
        />

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="34" height="34" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d={MARK_PATH} fill="#8fbcff" />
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
              color: "#8fbcff",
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
