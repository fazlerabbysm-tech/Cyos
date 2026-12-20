"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ShoppingBag, Shirt, Gem } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PriceDisplay } from "@/components/PriceDisplay";
import {
  HERO_SLIDES,
  NEW_ARRIVAL_SLIDES,
  CATEGORY_TILES_BY_TAB,
  SALE_PRODUCTS,
} from "@/data/homepage";
import styles from "./page.module.css";

interface HeroSlide {
  id: string;
  headline: string;
  subHeadline: string;
  prefix: string;
  cta: string;
  link?: string;
  image: string;
}

interface HomeProduct {
  id: string;
  title: string;
  priceBdt: number;
  salePriceBdt?: number | null;
  image: string;
  category: string;
  collection: string;
  href: string;
}

function parsePrice(priceStr: string): number {
  const cleaned = priceStr.replace(/[^\d.]/g, "");
  return Math.round(parseFloat(cleaned)) || 1000;
}

const FALLBACK_ARRIVALS: HomeProduct[] = NEW_ARRIVAL_SLIDES.map((item) => ({
  id: item.id,
  title: item.title,
  priceBdt: parsePrice(item.price),
  salePriceBdt: null,
  image: item.image,
  category: item.category,
  collection: "new-arrival",
  href: item.href,
}));

const FALLBACK_SALES: HomeProduct[] = SALE_PRODUCTS.map((item) => ({
  id: item.id,
  title: item.title,
  priceBdt: parsePrice(item.price),
  salePriceBdt: null,
  image: item.image,
  category: item.category,
  collection: "sale",
  href: item.href,
}));

const CATEGORY_CAROUSEL_ROWS = [
  { key: "women", label: "WOMEN'S CLOTHING", href: "/women" },
  { key: "mens", label: "MEN'S CLOTHING", href: "/men" },
  { key: "bag", label: "Bags", href: "/women?category=Bag" },
  { key: "jewellery", label: "Jewellery", href: "/women?category=Jewellery" },
] as const;

export default function HomePage() {
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(HERO_SLIDES);
  const [heroIndex, setHeroIndex] = useState(0);
  const [newArrivals, setNewArrivals] = useState<HomeProduct[]>(FALLBACK_ARRIVALS);
  const [saleItems, setSaleItems] = useState<HomeProduct[]>(FALLBACK_SALES);
  const [arrivalIndex, setArrivalIndex] = useState(0);
  const [categoryOffsets, setCategoryOffsets] = useState<Record<string, number>>({
    women: 0,
    mens: 0,
    bag: 0,
    jewellery: 0,
  });
  const [saleOffset, setSaleOffset] = useState(0);

  useEffect(() => {
    fetch("/api/banners", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.banners) && data.banners.length > 0) {
          setHeroSlides(data.banners);
          setHeroIndex(0);
        }
      })
      .catch(() => {});

    fetch("/api/products?collection=new-arrival&limit=100", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data.products)) return;
        const arrivals: HomeProduct[] = data.products.map(
          (p: {
            id: string;
            slug: string;
            title: string;
            priceBdt: number;
            salePriceBdt: number | null;
            image: string;
            category: string;
            collection: string;
          }) => ({
            id: p.id,
            title: p.title,
            priceBdt: p.priceBdt,
            salePriceBdt: p.salePriceBdt,
            image: p.image,
            category: p.category,
            collection: p.collection,
            href: `/product/${p.slug}`,
          })
        );
        setNewArrivals(arrivals);
        setArrivalIndex(0);
      })
      .catch(() => {});

    fetch("/api/products?limit=100", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!Array.isArray(data.products) || data.products.length === 0) return;
        const mapped: HomeProduct[] = data.products.map(
          (p: {
            id: string;
            slug: string;
            title: string;
            priceBdt: number;
            salePriceBdt: number | null;
            image: string;
            category: string;
            collection: string;
          }) => ({
            id: p.id,
            title: p.title,
            priceBdt: p.priceBdt,
            salePriceBdt: p.salePriceBdt,
            image: p.image,
            category: p.category,
            collection: p.collection,
            href: `/product/${p.slug}`,
          })
        );

        const sales = mapped.filter(
          (p) => p.collection === "sale" || (p.salePriceBdt && p.salePriceBdt < p.priceBdt)
        );
        if (sales.length > 0) {
          setSaleItems(sales);
          setSaleOffset(0);
        }
      })
      .catch(() => {});
  }, []);

  const currentHero = heroSlides[heroIndex] ?? heroSlides[0];
  const currentArrival = newArrivals[arrivalIndex % newArrivals.length] ?? newArrivals[0];

  const visibleDesktopArrivals =
    newArrivals.length <= 4
      ? newArrivals
      : [0, 1, 2, 3].map(
          (offset) => newArrivals[(arrivalIndex + offset) % newArrivals.length]
        );

  const rotateCategoryRow = (key: string, length: number, delta: number) => {
    if (length === 0) return;
    setCategoryOffsets((prev) => {
      const current = prev[key] ?? 0;
      const next = (current + delta + length) % length;
      return { ...prev, [key]: next };
    });
  };

  const rotatedSaleProducts =
    saleItems.length === 0
      ? []
      : [
          ...saleItems.slice(saleOffset),
          ...saleItems.slice(0, saleOffset),
        ].slice(0, 6);

  return (
    <>
      <Header />

      <main className={styles.main}>
        {/* 1. Hero Banner (1440 x 550) */}
        <section className={styles.heroSection} aria-label="Featured Promotion">
          <div className={styles.heroFrame}>
            <img
              src={currentHero.image}
              alt="CYOS Fashion Collection"
              className={styles.heroImage}
            />
            <div className={styles.heroGradient} />
            <div className={styles.heroContent}>
              <p className={styles.heroPrefix}>{currentHero.prefix}</p>
              <h1 className={styles.heroPercent}>{currentHero.headline}</h1>
              <p className={styles.heroDiscount}>{currentHero.subHeadline}</p>
              <Link href={currentHero.link || "/sale"} className={styles.heroCtaText}>
                {currentHero.cta}
              </Link>
              <div className={styles.heroMeta}>
                <span>@cyoslifestyle</span>
                <span>cyosbd.com</span>
              </div>
            </div>
          </div>

          <div className={styles.heroDots} role="tablist" aria-label="Hero slides">
            {heroSlides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                className={`${styles.heroDash} ${
                  idx === heroIndex ? styles.heroDashActive : ""
                }`}
                onClick={() => setHeroIndex(idx)}
              />
            ))}
          </div>
        </section>

        {/* 2. NEW ARRIVAL (Interactive Carousel on Mobile & Desktop) */}
        <section className={styles.section} aria-labelledby="new-arrival-heading">
          <h2 id="new-arrival-heading" className={styles.sectionTitle}>
            <Link href="/new-arrival">NEW ARRIVAL</Link>
          </h2>

          {/* Mobile Single Showcase Carousel */}
          {currentArrival ? (
            <div className={styles.newArrivalMobile}>
              <button
                type="button"
                className={`${styles.carouselArrow} ${styles.arrowLeft}`}
                aria-label="Previous new arrival"
                onClick={() =>
                  setArrivalIndex((prev) =>
                    prev === 0 ? newArrivals.length - 1 : prev - 1
                  )
                }
              >
                <ChevronLeft size={16} />
              </button>

              <Link href={currentArrival.href} className={styles.newArrivalCard}>
                <img
                  src={currentArrival.image}
                  alt={currentArrival.title}
                  className={styles.newArrivalImg}
                />
              </Link>

              <button
                type="button"
                className={`${styles.carouselArrow} ${styles.arrowRight}`}
                aria-label="Next new arrival"
                onClick={() =>
                  setArrivalIndex((prev) => (prev + 1) % newArrivals.length)
                }
              >
                <ChevronRight size={16} />
              </button>
            </div>
          ) : (
            <p style={{ textAlign: "center", color: "#666", padding: "16px 0" }}>
              No new arrival products available right now.
            </p>
          )}

          {/* Desktop 4-Card Interactive Carousel */}
          <div className={styles.newArrivalDesktopWrap}>
            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowLeft}`}
              aria-label="Previous new arrivals"
              onClick={() =>
                setArrivalIndex((prev) =>
                  prev === 0 ? newArrivals.length - 1 : prev - 1
                )
              }
            >
              <ChevronLeft size={18} />
            </button>

            <div className={styles.newArrivalDesktopGrid}>
              {visibleDesktopArrivals.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className={styles.desktopArrivalCard}
                >
                  <div className={styles.productImgWrap}>
                    <img
                      src={item.image}
                      alt={item.title}
                      className={styles.productImg}
                    />
                  </div>
                  <span className={styles.productTitle}>{item.title}</span>
                  <div style={{ marginTop: 2 }}>
                    <PriceDisplay
                      priceBdt={item.priceBdt}
                      salePriceBdt={item.salePriceBdt}
                      size="md"
                    />
                  </div>
                </Link>
              ))}
            </div>

            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowRight}`}
              aria-label="Next new arrivals"
              onClick={() =>
                setArrivalIndex((prev) => (prev + 1) % newArrivals.length)
              }
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className={styles.seeAllWrap}>
            <Link href="/new-arrival" className={styles.seeAllBtn}>
              See All
            </Link>
          </div>
        </section>

        {/* 3. CATEGORIES (Multi-row Carousel Style) */}
        <section className={styles.section} aria-labelledby="brows-category-heading">
          <h2 id="brows-category-heading" className={styles.sectionTitle}>
            CATEGORIES
          </h2>

          <div className={styles.categoryRowsWrap}>
            {CATEGORY_CAROUSEL_ROWS.map((row) => {
              const tiles = CATEGORY_TILES_BY_TAB[row.key] || [];
              const offset = categoryOffsets[row.key] ?? 0;
              const visibleTiles =
                tiles.length <= 3
                  ? tiles
                  : [0, 1, 2].map((i) => tiles[(offset + i) % tiles.length]);

              return (
                <div key={row.key} className={styles.categoryRow}>
                  <Link href={row.href} className={styles.categoryBadgeCard}>
                    <div className={styles.categoryBadgeIcon}>
                      {row.key === "women" ? (
                        <svg
                          width="52"
                          height="52"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M9 3l1.5 3h3L15 3h2l-1.5 4.5L19 19H5l3.5-11.5L7 3h2z" />
                        </svg>
                      ) : row.key === "mens" ? (
                        <Shirt size={48} strokeWidth={1.6} />
                      ) : row.key === "bag" ? (
                        <ShoppingBag size={48} strokeWidth={1.6} />
                      ) : (
                        <Gem size={48} strokeWidth={1.6} />
                      )}
                    </div>
                    <span className={styles.categoryBadgeLabel}>{row.label}</span>
                  </Link>

                  <div className={styles.categoryRowCarousel}>
                    <button
                      type="button"
                      className={`${styles.carouselArrow} ${styles.arrowLeft}`}
                      aria-label={`Previous ${row.label}`}
                      onClick={() => rotateCategoryRow(row.key, tiles.length, -1)}
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <div className={styles.categoryGrid}>
                      {visibleTiles.map((cat) => (
                        <Link
                          key={cat.id}
                          href={cat.href}
                          className={styles.categoryCard}
                        >
                          <div className={styles.categoryImgWrap}>
                            <img
                              src={cat.image}
                              alt={cat.label}
                              className={styles.categoryImg}
                            />
                          </div>
                          <span className={styles.categoryLabel}>{cat.label}</span>
                        </Link>
                      ))}
                    </div>

                    <button
                      type="button"
                      className={`${styles.carouselArrow} ${styles.arrowRight}`}
                      aria-label={`Next ${row.label}`}
                      onClick={() => rotateCategoryRow(row.key, tiles.length, 1)}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. SHOP ALL SALE */}
        <section className={styles.section} aria-labelledby="shop-sale-heading">
          <div className={styles.saleBadgeWrap}>
            <h2 id="shop-sale-heading" className={styles.saleBadge}>
              SHOP ALL SALE
            </h2>
          </div>

          <div className={styles.saleGridWrap}>
            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowLeft}`}
              aria-label="Previous sale items"
              onClick={() =>
                setSaleOffset((prev) =>
                  prev === 0 ? Math.max(saleItems.length - 1, 0) : prev - 1
                )
              }
            >
              <ChevronLeft size={16} />
            </button>

            <div className={styles.saleGrid}>
              {rotatedSaleProducts.map((product) => (
                <Link
                  key={product.id}
                  href={product.href}
                  className={styles.productCard}
                >
                  <div className={styles.productImgWrap}>
                    <img
                      src={product.image}
                      alt={product.title}
                      className={styles.productImg}
                    />
                  </div>
                  <span className={styles.productTitle}>{product.title}</span>
                  <div style={{ marginTop: 2 }}>
                    <PriceDisplay
                      priceBdt={product.priceBdt}
                      salePriceBdt={product.salePriceBdt}
                      size="md"
                    />
                  </div>
                </Link>
              ))}
            </div>

            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowRight}`}
              aria-label="Next sale items"
              onClick={() =>
                setSaleOffset((prev) =>
                  saleItems.length ? (prev + 1) % saleItems.length : 0
                )
              }
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className={styles.seeAllWrap}>
            <Link href="/sale" className={styles.seeAllBtn}>
              See All
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
