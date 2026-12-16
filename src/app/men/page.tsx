import { CollectionPage } from "@/components/CollectionPage";
import { CATALOG_PRODUCTS } from "@/data/catalog";

export default function MenPage() {
  return (
    <CollectionPage
      variant="men"
      bannerTitle="Men's Collection"
      bannerImage="/images/sale-kameez-black.jpg"
      heading="Men's Collection"
      breadcrumb="Home / Shop / Men's Collection"
      products={CATALOG_PRODUCTS.slice(0, 8)}
      categories={["Shirt", "Kameez", "Shrug"]}
    />
  );
}
