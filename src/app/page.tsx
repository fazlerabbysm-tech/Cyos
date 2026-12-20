"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PriceDisplay } from "@/components/PriceDisplay";
import {
  HERO_SLIDES,
  NEW_ARRIVAL_SLIDES,
  CATEGORY_TABS,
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

export default function HomePage() {
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(HERO_SLIDES);
  const [heroIndex, setHeroIndex] = useState(0);
  const [newArrivals, setNewArrivals] = useState<HomeProduct[]>(FALLBACK_ARRIVALS);
  const [saleItems, setSaleItems] = useState<HomeProduct[]>(FALLBACK_SALES);
  const [arrivalIndex, setArrivalIndex] = useState(0);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("women");
  const [categoryOffset, setCategoryOffset] = useState(0);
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
  const categoryTiles = CATEGORY_TILES_BY_TAB[activeCategoryTab] || [];

  const visibleDesktopArrivals =
    newArrivals.length <= 4
      ? newArrivals
      : [0, 1, 2, 3].map(
          (offset) => newArrivals[(arrivalIndex + offset) % newArrivals.length]
        );

  const handleCategoryTabChange = (tabId: string) => {
    setActiveCategoryTab(tabId);
    setCategoryOffset(0);
  };

  const visibleCategories =
    categoryTiles.length <= 3
      ? categoryTiles
      : [
          categoryTiles[categoryOffset % categoryTiles.length],
          categoryTiles[(categoryOffset + 1) % categoryTiles.length],
          categoryTiles[(categoryOffset + 2) % categoryTiles.length],
        ];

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

        {/* 3. BROWS CATEGORY */}
        <section className={styles.section} aria-labelledby="brows-category-heading">
          <h2 id="brows-category-heading" className={styles.sectionTitle}>
            BROWS CATEGORY
          </h2>

          <div className={styles.tabList} role="tablist" aria-label="Category tabs">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeCategoryTab === tab.id}
                className={`${styles.tabPill} ${
                  activeCategoryTab === tab.id ? styles.tabPillActive : ""
                }`}
                onClick={() => handleCategoryTabChange(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className={styles.categoryCarouselWrap}>
            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowLeft}`}
              aria-label="Previous categories"
              onClick={() =>
                setCategoryOffset((prev) =>
                  prev === 0 ? Math.max(categoryTiles.length - 1, 0) : prev - 1
                )
              }
            >
              <ChevronLeft size={16} />
            </button>

            <div className={styles.categoryGrid}>
              {visibleCategories.map((cat) => (
                <Link key={cat.id} href={cat.href} className={styles.categoryCard}>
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
              aria-label="Next categories"
              onClick={() =>
                setCategoryOffset((prev) =>
                  categoryTiles.length ? (prev + 1) % categoryTiles.length : 0
                )
              }
            >
              <ChevronRight size={16} />
            </button>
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
