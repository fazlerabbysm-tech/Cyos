import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { CATALOG_PRODUCTS, getProductBySlug, CatalogProduct } from "@/data/catalog";
import { ProductDetailClient } from "./ProductDetailClient";

export function generateStaticParams() {
  return CATALOG_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

async function ProductLoader({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let dbProduct = null;
  try {
    dbProduct = await prisma.product.findUnique({
      where: { slug },
      include: { variants: true },
    });
  } catch {
    dbProduct = null;
  }

  let product: CatalogProduct;

  if (dbProduct) {
    const parsedGallery = Array.isArray(dbProduct.gallery)
      ? dbProduct.gallery.filter((item): item is string => typeof item === "string")
      : [];

    product = {
      slug: dbProduct.slug,
      title: dbProduct.title,
      price: `৳ ${(dbProduct.salePriceBdt ?? dbProduct.priceBdt).toLocaleString()}`,
      priceBdt: dbProduct.priceBdt,
      salePriceBdt: dbProduct.salePriceBdt,
      priceNote: "(Incl. VAT)",
      sku: dbProduct.sku,
      color: dbProduct.color,
      category: dbProduct.category,
      collection: dbProduct.collection as CatalogProduct["collection"],
      image: dbProduct.image,
      gallery: parsedGallery.length > 0 ? parsedGallery : [dbProduct.image],
      sizes:
        dbProduct.variants.length > 0
          ? dbProduct.variants.map((v) => v.size)
          : ["S", "M", "L", "XL"],
      description: dbProduct.description,
    };
  } else {
    product = getProductBySlug(slug);
  }

  return <ProductDetailClient product={product} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<div style={{ padding: 48, textAlign: "center" }}>Loading product...</div>}>
      <ProductLoader params={params} />
    </Suspense>
  );
}
