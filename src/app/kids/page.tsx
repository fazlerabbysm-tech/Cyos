import { CollectionPage } from "@/components/CollectionPage";
import { CATALOG_PRODUCTS } from "@/data/catalog";

export default function KidsPage() {
  return (
    <CollectionPage
      variant="kids"
      bannerTitle="Kid's Collection"
      bannerImage="/images/kids-banner.jpg"
      heading="Kid's Collection"
      breadcrumb="Home / Shop / Kid's Collection"
      products={CATALOG_PRODUCTS.slice(2, 10)}
      categories={["Kameez", "Shirt", "Shrug"]}
    />
  );
}
