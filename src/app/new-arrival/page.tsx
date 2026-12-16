"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import styles from "./new-arrival.module.css";

const NEW_ARRIVAL_ITEMS = [
  ...CATALOG_PRODUCTS.filter((p) => p.collection === "new-arrival"),
  ...CATALOG_PRODUCTS.slice(0, 4),
];

export default function NewArrivalPage() {
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  const toggleWishlist = (slug: string) => {
    setWishlist((prev) => ({ ...prev, [slug]: !prev[slug] }));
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
            {NEW_ARRIVAL_ITEMS.map((item, idx) => {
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
                      onClick={() => toggleWishlist(key)}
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
