"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CatalogProduct } from "@/data/catalog";
import styles from "./CollectionPage.module.css";

interface CollectionPageProps {
  variant: "women" | "men" | "kids";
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
  products,
  categories,
}: CollectionPageProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("featured");
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  const bannerClass =
    variant === "women"
      ? styles.bannerWomen
      : variant === "men"
      ? styles.bannerMen
      : styles.bannerKids;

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
                      onClick={() =>
                        setWishlist((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                    >
                      <Heart size={16} fill={wished ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <span className={styles.cardPrice}>{item.price}</span>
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
