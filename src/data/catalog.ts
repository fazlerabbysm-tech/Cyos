export interface CatalogProduct {
  slug: string;
  title: string;
  price: string;
  priceBdt?: number;
  salePriceBdt?: number | null;
  priceNote?: string;
  sizeLabel?: string;
  sku: string;
  color: string;
  category: string;
  collection: "new-arrival" | "sale" | "women" | "men" | "kids";
  image: string;
  gallery: string[];
  sizes: string[];
  description: string;
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    slug: "painted-ladies-shrug",
    title: "Painted Ladies Shrug",
    price: "৳ 1,050",
    sizeLabel: "Size : S-M-L-XL",
    sku: "CYOS-SH-101",
    color: "Teal & Navy",
    category: "Women / Shrug",
    collection: "sale",
    image: "/images/new-arrival-shrug.jpg",
    gallery: [
      "/images/new-arrival-shrug.jpg",
      "/images/sale-shrug-red.jpg",
      "/images/cat-shrug.jpg",
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    description:
      "Hand-painted floral long kimono shrug crafted in breathable georgette. Designed with an effortless open-front drape and three-quarter sleeves.",
  },
  {
    slug: "red-floral-shrug",
    title: "Red Long Shrug",
    price: "৳ 1,100",
    sizeLabel: "Size : S-M-L-XL",
    sku: "CYOS-SH-102",
    color: "Crimson Red",
    category: "Women / Shrug",
    collection: "sale",
    image: "/images/sale-shrug-red.jpg",
    gallery: [
      "/images/sale-shrug-red.jpg",
      "/images/new-arrival-shrug.jpg",
      "/images/cat-shrug.jpg",
    ],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Vibrant crimson floral long shrug tailored for layered festive and casual looks. Lightweight, wrinkle-resistant fabric with rich hand-painted motifs.",
  },
  {
    slug: "ladies-karchupi-kameez-pink",
    title: "Pink Karchupi Kameez",
    price: "৳ 1,999",
    sizeLabel: "Size : S-M-L-XL",
    sku: "CYOS-KM-201",
    color: "Pastel Pink",
    category: "Women / Kameez",
    collection: "sale",
    image: "/images/sale-kameez-pink.jpg",
    gallery: [
      "/images/sale-kameez-pink.jpg",
      "/images/sale-kameez-black.jpg",
      "/images/hero-banner.jpg",
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
    description:
      "Pastel pink straight-cut kameez adorned with intricate karchupi handwork along the neckline and hem. Paired with matching dupatta.",
  },
  {
    slug: "ladies-karchupi-kameez-black",
    title: "Black Karchupi Kameez",
    price: "৳ 1,999",
    sizeLabel: "Size : S-M-L-XL",
    sku: "CYOS-KM-202",
    color: "Jet Black",
    category: "Women / Kameez",
    collection: "sale",
    image: "/images/sale-kameez-black.jpg",
    gallery: [
      "/images/sale-kameez-black.jpg",
      "/images/sale-kameez-pink.jpg",
      "/images/hero-banner.jpg",
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
    description:
      "Classic black embroidered karchupi kameez finished with delicate white lace border detailing at the sleeves and hemline.",
  },
  {
    slug: "pocket-sleeve-abaya",
    title: "Pocket Sleeve Abaya",
    price: "৳ 1,550",
    sizeLabel: "Size : FREE",
    sku: "CYOS-AB-301",
    color: "Coral & Black",
    category: "Women / Abaya",
    collection: "sale",
    image: "/images/cat-abaya.jpg",
    gallery: [
      "/images/cat-abaya.jpg",
      "/images/cat-shrug.jpg",
    ],
    sizes: ["FREE"],
    description:
      "Flowing kimono-style abaya with wide pocket sleeves and breathable inner layering. Designed for modest elegance and everyday comfort.",
  },
  {
    slug: "ladies-painted-shirt-red",
    title: "Ladies Painted Shirt",
    price: "৳ 1,250",
    sizeLabel: "Size : S-M-L-XL",
    sku: "CYOS-SR-401",
    color: "Red & White",
    category: "Women / Shirt",
    collection: "sale",
    image: "/images/sale-shirt-red.jpg",
    gallery: [
      "/images/sale-shirt-red.jpg",
      "/images/sale-shirt-pink.jpg",
      "/images/cat-shirt.jpg",
    ],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Statement abstract brush-stroke hand-painted linen-cotton long shirt with rolled cuffs and side slits.",
  },
  {
    slug: "ladies-painted-shirt-pink",
    title: "Floral Painted Shirt",
    price: "৳ 1,250",
    sizeLabel: "Size : S-M-L-XL",
    sku: "CYOS-SR-402",
    color: "Soft Pink",
    category: "Women / Shirt",
    collection: "sale",
    image: "/images/sale-shirt-pink.jpg",
    gallery: [
      "/images/sale-shirt-pink.jpg",
      "/images/sale-shirt-red.jpg",
      "/images/cat-shirt.jpg",
    ],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Soft blush linen tunic shirt featuring delicate hand-painted botanical florals along the bodice and cuffs.",
  },
  {
    slug: "navy-blue-straight-cut-kameez",
    title: "Navy Blue Straight-Cut Kameez",
    price: "৳ 2,395",
    priceNote: "(Incl. VAT)",
    sizeLabel: "Size : XS-XXXL",
    sku: "LKZ17031",
    color: "Blue",
    category: "Fall Collection / Fall Women",
    collection: "new-arrival",
    image: "/images/hero-banner.jpg",
    gallery: [
      "/images/hero-banner.jpg",
      "/images/sale-kameez-black.jpg",
      "/images/sale-kameez-pink.jpg",
      "/images/new-arrival-shrug.jpg",
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL", "XXXL"],
    description:
      "Navy Blue all-over printed straight-cut Kameez in Crepe fabric. Designed with a round neck and three-quarter sleeves. Embellished with karchupi at the top front and cuffs. Unlined.",
  },
  {
    slug: "embroidered-cloak-peach",
    title: "EMBROIDERED CLOAK-Peach",
    price: "3,650.00৳",
    sku: "CYOS-NA-501",
    color: "Peach",
    category: "New Arrival / Women",
    collection: "new-arrival",
    image: "/images/sale-kameez-pink.jpg",
    gallery: [
      "/images/sale-kameez-pink.jpg",
      "/images/new-arrival-shrug.jpg",
      "/images/sale-kameez-black.jpg",
    ],
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    description:
      "Signature CYOS embroidered cloak in soft peach tones with fine metallic threadwork and flowing silhouette.",
  },
  {
    slug: "embroidered-cloak-teal",
    title: "EMBROIDERED CLOAK-Teal",
    price: "3,650.00৳",
    sku: "CYOS-NA-502",
    color: "Teal",
    category: "New Arrival / Women",
    collection: "new-arrival",
    image: "/images/new-arrival-shrug.jpg",
    gallery: [
      "/images/new-arrival-shrug.jpg",
      "/images/sale-shrug-red.jpg",
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    description:
      "Hand-finished teal floral cloak layered over a sleek monochrome inner set.",
  },
  {
    slug: "embroidered-cloak-noir",
    title: "EMBROIDERED CLOAK-Noir",
    price: "3,650.00৳",
    sku: "CYOS-NA-503",
    color: "Black",
    category: "New Arrival / Women",
    collection: "new-arrival",
    image: "/images/sale-kameez-black.jpg",
    gallery: [
      "/images/sale-kameez-black.jpg",
      "/images/sale-kameez-pink.jpg",
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    description:
      "Jet black embroidered karchupi ensemble tailored for evening gatherings and festive occasions.",
  },
  {
    slug: "leopard-motif-tunic-shirt",
    title: "Leopard Motif Tunic Shirt",
    price: "3,650.00৳",
    sku: "CYOS-NA-504",
    color: "Camel Brown",
    category: "New Arrival / Women",
    collection: "new-arrival",
    image: "/images/cat-shirt.jpg",
    gallery: [
      "/images/cat-shirt.jpg",
      "/images/sale-shirt-red.jpg",
    ],
    sizes: ["S", "M", "L", "XL"],
    description:
      "Relaxed-fit long tunic shirt in an all-over leopard motif print with classic collar and curved hem.",
  },
];

export function getProductBySlug(slug: string): CatalogProduct {
  return (
    CATALOG_PRODUCTS.find((p) => p.slug === slug) ?? CATALOG_PRODUCTS[7]
  );
}
