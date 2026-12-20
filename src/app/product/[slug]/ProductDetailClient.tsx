"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Copy, Check, Ruler, Store } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CATALOG_PRODUCTS, CatalogProduct } from "@/data/catalog";
import { trackFbEvent } from "@/lib/fbpixel";
import { useStore } from "@/components/StoreContext";
import { PriceDisplay } from "@/components/PriceDisplay";
import styles from "./product.module.css";

export function ProductDetailClient({ product }: { product: CatalogProduct }) {
  const { refreshCart } = useStore();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [showStoreInfo, setShowStoreInfo] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);

  const numericPrice = parseInt(product.price.replace(/[^\d]/g, ""), 10) || 0;

  useEffect(() => {
    trackFbEvent("ViewContent", {
      content_ids: [product.sku],
      content_name: product.title,
      content_type: "product",
      value: numericPrice,
      currency: "BDT",
    });
  }, [product.sku, product.title, numericPrice]);

  const currentIdx = CATALOG_PRODUCTS.findIndex((p) => p.slug === product.slug);
  const prevProduct =
    CATALOG_PRODUCTS[
      (currentIdx - 1 + CATALOG_PRODUCTS.length) % CATALOG_PRODUCTS.length
    ];
  const nextProduct =
    CATALOG_PRODUCTS[(currentIdx + 1) % CATALOG_PRODUCTS.length];

  const related = CATALOG_PRODUCTS.filter((p) => p.slug !== product.slug).slice(
    0,
    4
  );

  const handleCopySku = () => {
    navigator.clipboard?.writeText(product.sku);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <>
      <Header />
      <main className={styles.wrapper}>
        <div className={styles.topBar}>
          <p>
            <Link href="/">Home</Link> / {product.category} / {product.title}
          </p>
          <div className={styles.navArrows}>
            <Link
              href={`/product/${prevProduct.slug}`}
              className={styles.navArrowLink}
              aria-label="Previous product"
            >
              <ArrowLeft size={14} />
            </Link>
            <Link
              href={`/product/${nextProduct.slug}`}
              className={styles.navArrowLink}
              aria-label="Next product"
            >
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className={styles.productGrid}>
          {/* Left Image Gallery */}
          <div className={styles.galleryWrap}>
            <div className={styles.thumbCol}>
              {product.gallery.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  className={`${styles.thumbBtn} ${
                    selectedImage === i ? styles.thumbBtnActive : ""
                  }`}
                  onClick={() => setSelectedImage(i)}
                  aria-label={`View image ${i + 1}`}
                >
                  <img
                    src={img}
                    alt={`${product.title} view ${i + 1}`}
                    className={styles.thumbImg}
                  />
                </button>
              ))}
            </div>

            <div className={styles.mainImgWrap}>
              <img
                src={product.gallery[selectedImage] ?? product.image}
                alt={product.title}
                className={styles.mainImg}
              />
            </div>
          </div>

          {/* Right Product Details */}
          <div className={styles.infoCol}>
            <h1 className={styles.title}>{product.title}</h1>

            <div className={styles.priceRow}>
              <PriceDisplay
                priceBdt={product.priceBdt ?? numericPrice}
                salePriceBdt={product.salePriceBdt}
                size="lg"
              />
              <span className={styles.vatNote}>
                {product.priceNote ?? "(Incl. VAT)"}
              </span>
            </div>

            <div className={styles.skuRow}>
              <span>SKU: {product.sku}</span>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={handleCopySku}
                aria-label="Copy SKU"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? "Copied" : ""}</span>
              </button>
            </div>

            <ul className={`${styles.specList} ${styles.shortDesc}`}>
              <li>
                <strong>Fabric:</strong> Breathable Premium Crepe / Hand-Finished
                Georgette
              </li>
              <li>
                <strong>Silhouette:</strong> Straight-Cut / Flowing Contemporary
                Fit
              </li>
              <li>
                <strong>Detailing:</strong> Artisan Karchupi &amp; Hand-Painted
                Accents
              </li>
              <li>
                <strong>Sleeves:</strong> Three-Quarter Sleeves
              </li>
              <li>
                <strong>Care:</strong> Gentle hand wash or dry clean only
              </li>
              <li>
                <strong>Origin:</strong> Designed &amp; Crafted in Bangladesh by CYOS
              </li>
            </ul>

            <p className={styles.colorRow}>
              <strong>Color:</strong> {product.color}
            </p>

            <div>
              <div className={styles.sizeHeader}>
                <span>Select Size</span>
                <button
                  type="button"
                  className={styles.sizeGuideBtn}
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                >
                  <Ruler size={14} />
                  <span>Size Guide</span>
                </button>
              </div>

              <div className={styles.sizeGrid}>
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`${styles.sizeCircle} ${
                      selectedSize === size ? styles.sizeCircleActive : ""
                    }`}
                    onClick={() => setSelectedSize(size)}
                  >
                    {size}
                  </button>
                ))}
              </div>

              {showSizeGuide && (
                <div className={styles.storeInfo} style={{ marginTop: 10 }}>
                  <strong>CYOS Standard Fit (Inches):</strong> XS (Chest 34) · S
                  (36) · M (38) · L (40) · XL (42) · XXL (44) · XXXL (46)
                </div>
              )}
            </div>

            <div className={styles.cartRow}>
              <label className={styles.qtyWrap}>
                <span>Qty:</span>
                <select
                  className={styles.qtySelect}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                disabled={!selectedSize}
                className={styles.addToCartBtn}
                style={
                  selectedSize
                    ? { background: "var(--cyos-plum)" }
                    : {
                        background: "#b5b2b8",
                        cursor: "not-allowed",
                        opacity: 0.75,
                      }
                }
                title={selectedSize ? "Add to cart" : "Please select a size first"}
                onClick={async () => {
                  if (!selectedSize) return;
                  trackFbEvent("AddToCart", {
                    content_ids: [product.sku],
                    content_name: product.title,
                    content_type: "product",
                    value: numericPrice * qty,
                    currency: "BDT",
                  });
                  await fetch("/api/cart", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      slug: product.slug,
                      size: selectedSize,
                      quantity: qty,
                    }),
                  });
                  await refreshCart();
                  setAddedToCart(true);
                  setTimeout(() => setAddedToCart(false), 2500);
                }}
              >
                Add to cart
              </button>
            </div>

            {addedToCart && (
              <p className={styles.addedMsg}>
                Added {qty} × {product.title} ({selectedSize}) to your bag!
              </p>
            )}

            <div className={styles.deliveryBox}>
              <ul className={styles.deliveryList}>
                <li>FREE DELIVERY at TK.3000 purchase</li>
                <li>
                  Product color may slightly vary, depending on your device&apos;s
                  screen resolution
                </li>
              </ul>
            </div>

            <button
              type="button"
              className={styles.storeCheckBtn}
              onClick={() => setShowStoreInfo((prev) => !prev)}
            >
              <Store size={14} />
              <span>CHECK IN-STORE AVAILABILITY</span>
            </button>

            {showStoreInfo && (
              <div className={styles.storeInfo}>
                Available at{" "}
                <strong>CYOS Flagship — Priyo Prangon, Paribagh, Dhaka</strong>{" "}
                (In stock for sizes S–XL).
              </div>
            )}
          </div>
        </div>

        {/* Description */}
        <section className={styles.descSection}>
          <h2 className={styles.descTab}>Description</h2>
          <p className={styles.shortDesc}>{product.description}</p>
        </section>

        {/* Related Products */}
        <section className={styles.relatedSection}>
          <h2 className={styles.relatedHeading}>Related products</h2>
          <div className={styles.relatedGrid}>
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/product/${item.slug}`}
                className={styles.relatedCard}
              >
                <div className={styles.relatedImgWrap}>
                  <img
                    src={item.image}
                    alt={item.title}
                    className={styles.relatedImg}
                  />
                </div>
                <span className={styles.relatedTitle}>{item.title}</span>
                <span className={styles.relatedPrice}>{item.price}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
