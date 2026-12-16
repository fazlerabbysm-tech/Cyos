import { CATALOG_PRODUCTS, getProductBySlug } from "@/data/catalog";
import { ProductDetailClient } from "./ProductDetailClient";

export function generateStaticParams() {
  return CATALOG_PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  return <ProductDetailClient product={product} />;
}
