"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PriceDisplay } from "@/components/PriceDisplay";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import styles from "./new-arrival.module.css";

interface DisplayItem {
  slug: string;
  title: string;
  priceBdt: number;
  salePriceBdt?: number | null;
  image: string;
}

const FALLBACK_ITEMS: DisplayItem[] = CATALOG_PRODUCTS.filter(
  (p) => p.collection === "new-arrival"
).map((p) => ({
  slug: p.slug,
  title: p.title,
  priceBdt: Math.round(parseFloat(p.price.replace(/[^\d.]/g, ""))) || 1000,
  salePriceBdt: null,
  image: p.image,
}));

export default function NewArrivalPage() {
  const [items, setItems] = useState<DisplayItem[]>(FALLBACK_ITEMS);
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/products?collection=new-arrival", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.products) && data.products.length > 0) {
          setItems(
            data.products.map(
              (p: {
                slug: string;
                title: string;
                priceBdt: number;
                salePriceBdt: number | null;
                image: string;
              }) => ({
                slug: p.slug,
                title: p.title,
                priceBdt: p.priceBdt,
                salePriceBdt: p.salePriceBdt,
                image: p.image,
              })
            )
          );
        }
      })
      .catch(() => {});
  }, []);

  const toggleWishlist = async (slug: string, key: string) => {
    setWishlist((prev) => ({ ...prev, [key]: !prev[key] }));
    await fetch("/api/wishlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    }).catch(() => {});
  };

  return (
    <>
      <Header />
      <main>
        <div className={styles.bannerWrap}>
          <img
            src="/images/new-arrival-banner.jpg"
            alt="New Arrival"
            className={styles.bannerImg}
          />
        </div>

        <div className={styles.headerBlock}>
          <h1 className={styles.pageTitle}>NEW ARRIVAL</h1>
          <p className={styles.breadcrumb}>
            <Link href="/">HOME</Link> / NEW ARRIVAL
          </p>
        </div>

        <section className={styles.gridSection} aria-label="New Arrival Products">
          <div className={styles.grid}>
            {items.map((item, idx) => {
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
                    <Link href={`/product/${item.slug}`} className={styles.cardTitle}>
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      aria-label={`Save ${item.title} to wishlist`}
                      className={`${styles.heartBtn} ${wished ? styles.heartActive : ""}`}
                      onClick={() => toggleWishlist(item.slug, key)}
                    >
                      <Heart size={16} fill={wished ? "currentColor" : "none"} />
                    </button>
                  </div>
                  <div style={{ marginTop: 4 }}>
                    <PriceDisplay
                      priceBdt={item.priceBdt}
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
