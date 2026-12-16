"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useStore } from "@/components/StoreContext";

interface WishlistRow {
  id: string;
  product: {
    id: string;
    slug: string;
    title: string;
    priceBdt: number;
    image: string;
  };
}

export default function WishlistPage() {
  const { user } = useStore();
  const [items, setItems] = useState<WishlistRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/wishlist")
      .then((r) => r.json())
      .then((data) => setItems(data.items ?? []))
      .finally(() => setLoading(false));
  }, [user]);

  const removeWish = async (productId: string) => {
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId }),
    });
    setItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  return (
    <>
      <Header />
      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "32px 16px 72px" }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 20 }}>
          MY WISHLIST
        </h1>

        {!user ? (
          <div style={{ border: "1px solid #e5e2e8", padding: 32, textAlign: "center" }}>
            <p style={{ marginBottom: 14 }}>
              Please log in from your account dashboard to view saved wishlist items.
            </p>
            <Link
              href="/dashboard"
              style={{
                background: "#3b1e4d",
                color: "#fff",
                padding: "10px 22px",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Go to Account Login
            </Link>
          </div>
        ) : loading ? (
          <p>Loading wishlist...</p>
        ) : items.length === 0 ? (
          <p>No saved items yet. Tap the heart icon on any product to save it!</p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
              gap: 20,
            }}
          >
            {items.map((w) => (
              <div
                key={w.id}
                style={{ border: "1px solid #e5e2e8", padding: 10, display: "flex", flexDirection: "column", gap: 8 }}
              >
                <Link href={`/product/${w.product.slug}`}>
                  <img
                    src={w.product.image}
                    alt={w.product.title}
                    style={{ width: "100%", aspectRatio: "3/4", objectFit: "cover" }}
                  />
                </Link>
                <strong style={{ fontSize: 13 }}>{w.product.title}</strong>
                <span style={{ fontSize: 12, color: "#555" }}>
                  ৳ {w.product.priceBdt.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => removeWish(w.product.id)}
                  style={{
                    background: "none",
                    border: "1px solid #d5d0da",
                    padding: "6px 10px",
                    fontSize: 11.5,
                    fontWeight: 600,
                  }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
