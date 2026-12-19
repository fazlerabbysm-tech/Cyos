"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PriceDisplay } from "@/components/PriceDisplay";

interface SearchProduct {
  id: string;
  slug: string;
  title: string;
  priceBdt: number;
  salePriceBdt: number | null;
  category: string;
  image: string;
}

function SearchResultsInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";

  const [inputVal, setInputVal] = useState(query);
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("featured");

  useEffect(() => {
    setInputVal(query);
    setLoading(true);
    const url = query
      ? `/api/products?q=${encodeURIComponent(query)}&sort=${sortBy}`
      : `/api/products?sort=${sortBy}`;

    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setProducts(Array.isArray(data.products) ? data.products : []);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [query, sortBy]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputVal.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  };

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 16px 72px" }}>
      <div style={{ marginBottom: 24, textAlign: "center" }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, textTransform: "uppercase" }}>
          {query ? `Search Results for "${query}"` : "Search Products"}
        </h1>
        <p style={{ fontSize: 12.5, color: "#666", marginTop: 6 }}>
          <Link href="/">Home</Link> / Search
        </p>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <form
          onSubmit={handleSearch}
          style={{ display: "flex", flex: 1, maxWidth: 420, gap: 8 }}
        >
          <input
            type="search"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Search by product name, category, color, SKU..."
            style={{
              flex: 1,
              border: "1px solid #d5d0da",
              borderRadius: 4,
              padding: "9px 12px",
              fontSize: 13,
            }}
          />
          <button
            type="submit"
            style={{
              background: "#3b1e4d",
              color: "#fff",
              border: "none",
              borderRadius: 4,
              padding: "0 16px",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            <Search size={15} />
            <span>Search</span>
          </button>
        </form>

        <select
          aria-label="Sort search results"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={{
            border: "1px solid #d5d0da",
            borderRadius: 4,
            padding: "8px 12px",
            fontSize: 12.5,
            background: "#fff",
          }}
        >
          <option value="featured">Sort By: Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <p style={{ textAlign: "center", padding: "40px 0" }}>Searching products...</p>
      ) : products.length === 0 ? (
        <div
          style={{
            border: "1px solid #e5e2e8",
            padding: "48px 20px",
            textAlign: "center",
          }}
        >
          <p style={{ fontSize: 15, marginBottom: 14 }}>
            No products found matching &ldquo;{query}&rdquo;.
          </p>
          <Link
            href="/new-arrival"
            style={{
              background: "#3b1e4d",
              color: "#fff",
              padding: "10px 22px",
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
            }}
          >
            Browse New Arrivals
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
            gap: "24px 16px",
          }}
        >
          {products.map((item) => (
            <Link
              key={item.id}
              href={`/product/${item.slug}`}
              style={{ display: "flex", flexDirection: "column" }}
            >
              <div
                style={{
                  width: "100%",
                  aspectRatio: "3 / 4",
                  overflow: "hidden",
                  background: "#f8f7f9",
                  marginBottom: 8,
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 700 }}>{item.title}</span>
              <div style={{ marginTop: 3 }}>
                <PriceDisplay
                  priceBdt={item.priceBdt}
                  salePriceBdt={item.salePriceBdt}
                  size="sm"
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div style={{ padding: 48, textAlign: "center" }}>Loading search...</div>}>
        <SearchResultsInner />
      </Suspense>
      <Footer />
    </>
  );
}
