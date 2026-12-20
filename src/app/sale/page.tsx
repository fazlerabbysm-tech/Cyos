"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PriceDisplay } from "@/components/PriceDisplay";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import styles from "./sale.module.css";

interface SaleItem {
  slug: string;
  title: string;
  priceBdt: number;
  salePriceBdt?: number | null;
  sizeLabel: string;
  image: string;
}

const FALLBACK_SALE: SaleItem[] = CATALOG_PRODUCTS.filter(
  (p) => p.collection === "sale"
).map((p) => ({
  slug: p.slug,
  title: p.title,
  priceBdt: Math.round(parseFloat(p.price.replace(/[^\d.]/g, ""))) || 1000,
  salePriceBdt: null,
  sizeLabel: p.sizeLabel ?? "Size : S-M-L-XL",
  image: p.image,
}));

export default function SalePage() {
  const [items, setItems] = useState<SaleItem[]>(FALLBACK_SALE);

  useEffect(() => {
    fetch("/api/products?limit=100", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.products)) {
          const saleProducts = data.products.filter(
            (p: { collection?: string; priceBdt: number; salePriceBdt: number | null }) =>
              p.collection === "sale" || (p.salePriceBdt != null && p.salePriceBdt < p.priceBdt)
          );
          setItems(
            saleProducts.map(
              (p: {
                slug: string;
                title: string;
                priceBdt: number;
                salePriceBdt: number | null;
                image: string;
                variants?: { size: string }[];
              }) => ({
                slug: p.slug,
                title: p.title,
                priceBdt: p.priceBdt,
                salePriceBdt: p.salePriceBdt,
                sizeLabel: p.variants?.length
                  ? `Size : ${p.variants.map((v) => v.size).join("-")}`
                  : "Size : S-M-L-XL",
                image: p.image,
              })
            )
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <Header />
      <main>
        <section className={styles.saleBanner} aria-label="Sale Promotion">
          <div className={styles.saleBannerInner}>
            <div className={styles.saleLeft}>
              <h1 className={styles.saleScript}>Sale</h1>
              <p className={styles.saleSub}>LIMITED QUANTITIES</p>
            </div>

            <div className={styles.saleBadgeCircle}>
              <span className={styles.saleBadgeSmall}>UP TO</span>
              <span className={styles.saleBadgeBig}>70%</span>
              <span className={styles.saleBadgeSmall}>OFF</span>
            </div>

            <div className={styles.saleRight}>
              <p className={styles.saleWeek}>THIS WEEK ONLY</p>
              <p className={styles.saleExtra}>
                GET EXTRA
                <br />
                10% OFF
              </p>
            </div>
          </div>
        </section>

        <section className={styles.gridSection} aria-label="Sale Products">
          <div className={styles.grid}>
            {items.map((item, idx) => (
              <article key={`${item.slug}-${idx}`} className={styles.card}>
                <Link href={`/product/${item.slug}`} className={styles.imgWrap}>
                  <img
                    src={item.image}
                    alt={item.title}
                    className={styles.img}
                  />
                </Link>
                <h2 className={styles.cardTitle}>{item.title}</h2>
                <div style={{ marginTop: 4 }}>
                  <PriceDisplay
                    priceBdt={item.priceBdt}
                    salePriceBdt={item.salePriceBdt}
                    size="sm"
                  />
                </div>
                <p className={styles.cardMeta}>{item.sizeLabel}</p>
                <Link href={`/product/${item.slug}`} className={styles.shopBtn}>
                  SHOP NOW
                </Link>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
