import Link from "next/link";

export default function NotFound() {
  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: "96px 24px" }}>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-title-1)", margin: "0 0 8px" }}>
        The item cannot be found
      </h1>
      <p style={{ color: "var(--text-secondary)", fontSize: "var(--text-body)" }}>
        It may have been renamed, or moved to a different folder.
      </p>
      <p style={{ fontSize: "var(--text-body)" }}>
        <Link href="/work">All work</Link>
        {" or "}
        <Link href="/">the desktop</Link>
      </p>
    </main>
  );
}
