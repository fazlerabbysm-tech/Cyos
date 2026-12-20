"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { PriceDisplay } from "./PriceDisplay";
import { CatalogProduct } from "@/data/catalog";
import styles from "./CollectionPage.module.css";

interface CollectionPageProps {
  variant: "women" | "men";
  bannerTitle: string;
  bannerImage: string;
  heading: string;
  breadcrumb: string;
  products: CatalogProduct[];
  categories: string[];
}

export function CollectionPage({
  variant,
  bannerTitle,
  bannerImage,
  heading,
  breadcrumb,
  products: initialProducts,
  categories,
}: CollectionPageProps) {
  const [products, setProducts] = useState<CatalogProduct[]>(initialProducts);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const catParam = params.get("category");
    if (catParam) {
      setSelectedCategory(catParam);
    }

    const url = q
      ? `/api/products?q=${encodeURIComponent(q)}&limit=100`
      : `/api/products?limit=100`;

    fetch(url, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.products)) {
          const mapped: CatalogProduct[] = data.products.map(
            (p: {
              slug: string;
              title: string;
              priceBdt: number;
              salePriceBdt: number | null;
              sku: string;
              color: string;
              category: string;
              collection: CatalogProduct["collection"];
              image: string;
              gallery: unknown;
              description: string;
            }) => ({
              slug: p.slug,
              title: p.title,
              price: `৳ ${(p.salePriceBdt ?? p.priceBdt).toLocaleString()}`,
              priceBdt: p.priceBdt,
              salePriceBdt: p.salePriceBdt,
              sku: p.sku,
              color: p.color,
              category: p.category,
              collection: p.collection,
              image: p.image,
              gallery: Array.isArray(p.gallery)
                ? p.gallery.filter((item): item is string => typeof item === "string")
                : [p.image],
              sizes: ["S", "M", "L", "XL"],
              description: p.description,
            })
          );

          if (q) {
            setProducts(mapped);
          } else {
            const sectionFiltered = mapped.filter((p) => {
              const col = (p.collection || "").toLowerCase();
              const cat = (p.category || "").toLowerCase();
              if (variant === "women") {
                return col === "women" || /\bwomen\b/.test(cat);
              }
              return col === "men" || /\bmen\b/.test(cat);
            });
            setProducts(sectionFiltered);
          }
        }
      })
      .catch(() => {});
  }, [variant]);

  const bannerClass =
    variant === "women" ? styles.bannerWomen : styles.bannerMen;

  const filtered = products.filter(
    (p) =>
      selectedCategory === "All" ||
      p.category.toLowerCase().includes(selectedCategory.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    const numA = parseInt(a.price.replace(/[^\d]/g, ""), 10) || 0;
    const numB = parseInt(b.price.replace(/[^\d]/g, ""), 10) || 0;
    if (sortBy === "price-asc") return numA - numB;
    if (sortBy === "price-desc") return numB - numA;
    return 0;
  });

  return (
    <>
      <Header />
      <main>
        <section className={`${styles.banner} ${bannerClass}`}>
          <img src={bannerImage} alt={bannerTitle} className={styles.bannerImg} />
          <div className={styles.bannerInner}>
            <h1 className={styles.bannerTitle}>{bannerTitle}</h1>
            <a href="#collection-grid" className={styles.shopNowBtn}>
              SHOP NOW
            </a>
          </div>
        </section>

        <div className={styles.headerBlock}>
          <h2 className={styles.collectionHeading}>{heading}</h2>
          <p className={styles.breadcrumb}>{breadcrumb}</p>
        </div>

        <div className={styles.toolbar}>
          <div className={styles.filterRow}>
            {["All", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`${styles.filterChip} ${
                  selectedCategory === cat ? styles.filterChipActive : ""
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <select
            aria-label="Sort products"
            className={styles.sortSelect}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">Sort By: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        <section
          id="collection-grid"
          className={styles.gridSection}
          aria-label={heading}
        >
          <div className={styles.grid}>
            {sorted.map((item, idx) => {
              const key = `${item.slug}-${idx}`;
              const wished = !!wishlist[key];
              return (
                <article key={key} className={styles.card}>
                  <Link href={`/product/${item.slug}`} className={styles.imgWrap}>
                    <img
                      src={item.image}
                      alt={item.title}
                      className={styles.img}
                    />
                  </Link>
                  <div className={styles.cardTopRow}>
                    <Link
                      href={`/product/${item.slug}`}
                      className={styles.cardTitle}
                    >
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Wishlist ${item.title}`}
                      className={`${styles.heartBtn} ${
                        wished ? styles.heartActive : ""
                      }`}
                      onClick={() => {
                        setWishlist((prev) => ({ ...prev, [key]: !prev[key] }));
                        fetch("/api/wishlist", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ slug: item.slug }),
                        }).catch(() => {});
                      }}
                    >
                      <Heart size={16} fill={wished ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <PriceDisplay
                      priceBdt={
                        item.priceBdt ??
                        (Math.round(parseFloat(item.price.replace(/[^\d.]/g, ""))) || 1000)
                      }
                      salePriceBdt={item.salePriceBdt}
                      size="sm"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
