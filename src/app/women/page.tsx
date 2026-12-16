import { CollectionPage } from "@/components/CollectionPage";
import { CATALOG_PRODUCTS } from "@/data/catalog";

export default function WomenPage() {
  return (
    <CollectionPage
      variant="women"
      bannerTitle="Women's Collection"
      bannerImage="/images/sale-kameez-pink.jpg"
      heading="Women's Collection"
      breadcrumb="Home / Shop / Women's Collection"
      products={CATALOG_PRODUCTS.slice(0, 12)}
      categories={["Shrug", "Kameez", "Abaya", "Shirt"]}
    />
  );
}
