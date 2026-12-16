import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import styles from "./sale.module.css";

const SALE_GRID_ITEMS = [
  ...CATALOG_PRODUCTS.filter((p) => p.collection === "sale"),
  ...CATALOG_PRODUCTS.filter((p) => p.collection === "sale").slice(0, 5),
];

export default function SalePage() {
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
            {SALE_GRID_ITEMS.map((item, idx) => (
              <article key={`${item.slug}-${idx}`} className={styles.card}>
                <Link href={`/product/${item.slug}`} className={styles.imgWrap}>
                  <img
                    src={item.image}
                    alt={item.title}
                    className={styles.img}
                  />
                </Link>
                <h2 className={styles.cardTitle}>{item.title}</h2>
                <p className={styles.cardMeta}>
                  {item.price} / {item.sizeLabel ?? "Size : S-M-L-XL"}
                </p>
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
