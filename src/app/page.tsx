"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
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

export default function HomePage() {
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(HERO_SLIDES);
  const [heroIndex, setHeroIndex] = useState(0);
  const [arrivalIndex, setArrivalIndex] = useState(0);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("women");
  const [categoryOffset, setCategoryOffset] = useState(0);
  const [saleOffset, setSaleOffset] = useState(0);

  useEffect(() => {
    fetch("/api/banners")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.banners) && data.banners.length > 0) {
          setHeroSlides(data.banners);
          setHeroIndex(0);
        }
      })
      .catch(() => {});
  }, []);

  const currentHero = heroSlides[heroIndex] ?? heroSlides[0];
  const currentArrival = NEW_ARRIVAL_SLIDES[arrivalIndex];
  const categoryTiles = CATEGORY_TILES_BY_TAB[activeCategoryTab] || [];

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

  const rotatedSaleProducts = [
    ...SALE_PRODUCTS.slice(saleOffset),
    ...SALE_PRODUCTS.slice(0, saleOffset),
  ];

  return (
    <>
      <Header />

      <main className={styles.main}>
        {/* 1. Hero Banner */}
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

        {/* 2. NEW ARRIVAL */}
        <section className={styles.section} aria-labelledby="new-arrival-heading">
          <h2 id="new-arrival-heading" className={styles.sectionTitle}>
            NEW ARRIVAL
          </h2>

          {/* Mobile Single Showcase Carousel (Front_Page.png) */}
          <div className={styles.newArrivalMobile}>
            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowLeft}`}
              aria-label="Previous new arrival"
              onClick={() =>
                setArrivalIndex((prev) =>
                  prev === 0 ? NEW_ARRIVAL_SLIDES.length - 1 : prev - 1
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
                setArrivalIndex((prev) => (prev + 1) % NEW_ARRIVAL_SLIDES.length)
              }
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Desktop 4-column Grid */}
          <div className={styles.newArrivalDesktopGrid}>
            {NEW_ARRIVAL_SLIDES.map((item) => (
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
                <span className={styles.productPrice}>{item.price}</span>
              </Link>
            ))}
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
                  prev === 0 ? SALE_PRODUCTS.length - 1 : prev - 1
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
                  <span className={styles.productPrice}>{product.price}</span>
                </Link>
              ))}
            </div>

            <button
              type="button"
              className={`${styles.carouselArrow} ${styles.arrowRight}`}
              aria-label="Next sale items"
              onClick={() =>
                setSaleOffset((prev) => (prev + 1) % SALE_PRODUCTS.length)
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

        {/* 5. Kid's Collection Banner */}
        <section className={styles.kidsBanner} aria-label="Kid's Collection">
          <img
            src="/images/kids-banner.jpg"
            alt="Kid's Collection"
            className={styles.kidsBannerImg}
          />
          <div className={styles.kidsBannerOverlay} />
          <div className={styles.kidsBannerContent}>
            <h2 className={styles.kidsTitle}>
              <span className={styles.kidsTitleLine}>Kid&apos;s</span>
              <span className={styles.kidsTitleLine}>Collection</span>
            </h2>
            <Link href="/kids" className={styles.kidsShopBtn}>
              SHOP NOW
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
