import Link from "next/link";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function InfoPage({
  title,
  paragraphs,
}: {
  title: string;
  paragraphs: string[];
}) {
  return (
    <>
      <Header />
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "40px 20px 80px" }}>
        <p style={{ fontSize: 12, color: "#666", marginBottom: 10 }}>
          <Link href="/">Home</Link> / {title}
        </p>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 800,
            color: "#3b1e4d",
            marginBottom: 20,
            textTransform: "uppercase",
          }}
        >
          {title}
        </h1>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, lineHeight: 1.7, fontSize: 15 }}>
          {paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
