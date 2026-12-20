export interface ProductItem {
  id: string;
  title: string;
  price: string;
  image: string;
  category: string;
  href: string;
}

export interface CategoryTile {
  id: string;
  label: string;
  image: string;
  href: string;
}

export const DESKTOP_NAV_LINKS = [
  { label: "SALE", href: "/sale", highlight: true },
  { label: "NEW ARRIVAL", href: "/new-arrival" },
  { label: "WOMEN", href: "/women" },
  { label: "MEN", href: "/men" },
  { label: "BAGS", href: "/women" },
  { label: "SHOES", href: "/women" },
  { label: "BEAUTY", href: "/women" },
  { label: "JEWELLERY & WATCHES", href: "/women" },
  { label: "GIFTS", href: "/women" },
  { label: "BRANDS", href: "/new-arrival" },
];

export const MOBILE_DRAWER_ITEMS = [
  {
    label: "New Arrival",
    href: "/new-arrival",
    subItems: ["Latest Drops", "Festive Kameez", "Printed Shrugs"],
  },
  {
    label: "Puja '23",
    href: "/new-arrival",
    subItems: ["Festive Kameez", "Printed Shrugs", "Couple Sets"],
  },
  {
    label: "Fall '23",
    href: "/new-arrival",
    subItems: ["Layered Kimonos", "Long Tunics", "Shawls"],
  },
  {
    label: "Women",
    href: "/women",
    subItems: ["Abaya", "Shrug", "Kameez", "Shirt", "Kimono"],
  },
  {
    label: "Men",
    href: "/men",
    subItems: ["Panjabi", "Polo T-Shirt", "Casual Shirts"],
  },
  {
    label: "9 to 9",
    href: "/women",
    subItems: ["Workwear Shirts", "Minimalist Kurtis"],
  },
  {
    label: "Nargisus",
    href: "/new-arrival",
    subItems: ["Signature Embroidered", "Luxury Pret"],
  },
  {
    label: "Home Decor",
    href: "/new-arrival",
    subItems: ["Cushion Covers", "Table Runners"],
  },
];

export const HERO_SLIDES = [
  {
    id: "discount-30",
    headline: "30%",
    subHeadline: "DISCOUNT",
    prefix: "UP TO",
    cta: "Grab Yours Now",
    image: "/images/hero-banner.jpg",
  },
  {
    id: "new-season",
    headline: "50%",
    subHeadline: "FESTIVE",
    prefix: "UP TO",
    cta: "Explore Collection",
    image: "/images/hero-banner.jpg",
  },
  {
    id: "flash-sale",
    headline: "70%",
    subHeadline: "MEGA SALE",
    prefix: "UP TO",
    cta: "Shop Limited Deals",
    image: "/images/hero-banner.jpg",
  },
];

export const NEW_ARRIVAL_SLIDES: ProductItem[] = [
  {
    id: "na-1",
    title: "Painted Ladies Shrug",
    price: "৳ 1,050 Taka",
    image: "/images/new-arrival-shrug.jpg",
    category: "Shrug",
    href: "/product/painted-ladies-shrug",
  },
  {
    id: "na-2",
    title: "Red Floral Ladies Shrug",
    price: "৳ 1,050 Taka",
    image: "/images/sale-shrug-red.jpg",
    category: "Shrug",
    href: "/product/red-floral-shrug",
  },
  {
    id: "na-3",
    title: "Ladies Karchupi Kameez",
    price: "৳ 1,999 Taka",
    image: "/images/sale-kameez-pink.jpg",
    category: "Kameez",
    href: "/product/ladies-karchupi-kameez-pink",
  },
  {
    id: "na-4",
    title: "Black Karchupi Kameez",
    price: "৳ 1,999 Taka",
    image: "/images/sale-kameez-black.jpg",
    category: "Kameez",
    href: "/product/ladies-karchupi-kameez-black",
  },
];

export const CATEGORY_TABS = [
  { id: "women", label: "Women" },
  { id: "mens", label: "Men's" },
  { id: "bag", label: "Bag" },
  { id: "jewellery", label: "Jewellery" },
  { id: "accessories", label: "Accessories" },
] as const;

export const CATEGORY_TILES_BY_TAB: Record<string, CategoryTile[]> = {
  women: [
    { id: "w-1", label: "Abaya", image: "/images/cat-abaya.jpg", href: "/women?category=Abaya" },
    { id: "w-2", label: "Shrug", image: "/images/cat-shrug.jpg", href: "/women?category=Shrug" },
    { id: "w-3", label: "Shirt", image: "/images/cat-shirt.jpg", href: "/women?category=Shirt" },
    { id: "w-4", label: "Kameez", image: "/images/sale-kameez-pink.jpg", href: "/women?category=Kameez" },
  ],
  mens: [
    { id: "m-1", label: "Panjabi", image: "/images/sale-kameez-black.jpg", href: "/men?category=Panjabi" },
    { id: "m-2", label: "Shirts", image: "/images/cat-shirt.jpg", href: "/men?category=Shirt" },
    { id: "m-3", label: "Kurtas", image: "/images/new-arrival-shrug.jpg", href: "/men?category=Kurta" },
  ],
  bag: [
    { id: "b-1", label: "Tote Bags", image: "/images/cat-shrug.jpg", href: "/women?category=Bag" },
    { id: "b-2", label: "Clutches", image: "/images/sale-kameez-pink.jpg", href: "/women?category=Bag" },
    { id: "b-3", label: "Crossbody", image: "/images/cat-abaya.jpg", href: "/women?category=Bag" },
  ],
  jewellery: [
    { id: "j-1", label: "Earrings", image: "/images/sale-shirt-pink.jpg", href: "/women?category=Jewellery" },
    { id: "j-2", label: "Necklaces", image: "/images/sale-kameez-black.jpg", href: "/women?category=Jewellery" },
    { id: "j-3", label: "Bracelets", image: "/images/sale-shirt-red.jpg", href: "/women?category=Jewellery" },
  ],
  accessories: [
    { id: "a-1", label: "Hijabs", image: "/images/cat-abaya.jpg", href: "/women?category=Accessories" },
    { id: "a-2", label: "Sunglasses", image: "/images/sale-shirt-red.jpg", href: "/women?category=Accessories" },
    { id: "a-3", label: "Scarves", image: "/images/sale-shirt-pink.jpg", href: "/women?category=Accessories" },
  ],
};

export const SALE_PRODUCTS: ProductItem[] = [
  {
    id: "sale-1",
    title: "Painted Ladies Shrug",
    price: "৳ 1,050 Taka",
    image: "/images/new-arrival-shrug.jpg",
    category: "Shrug",
    href: "/product/painted-ladies-shrug",
  },
  {
    id: "sale-2",
    title: "Painted Ladies Shrug",
    price: "৳ 1,050 Taka",
    image: "/images/sale-shrug-red.jpg",
    category: "Shrug",
    href: "/product/red-floral-shrug",
  },
  {
    id: "sale-3",
    title: "Ladies Karchupi Kameez",
    price: "৳ 1,999 Taka",
    image: "/images/sale-kameez-pink.jpg",
    category: "Kameez",
    href: "/product/ladies-karchupi-kameez-pink",
  },
  {
    id: "sale-4",
    title: "Ladies Karchupi Kameez",
    price: "৳ 1,999 Taka",
    image: "/images/sale-kameez-black.jpg",
    category: "Kameez",
    href: "/product/ladies-karchupi-kameez-black",
  },
  {
    id: "sale-5",
    title: "Ladies Painted Shirt",
    price: "৳ 1,250 Taka",
    image: "/images/sale-shirt-red.jpg",
    category: "Shirt",
    href: "/product/ladies-painted-shirt-red",
  },
  {
    id: "sale-6",
    title: "Ladies Painted Shirt",
    price: "৳ 1,250 Taka",
    image: "/images/sale-shirt-pink.jpg",
    category: "Shirt",
    href: "/product/ladies-painted-shirt-pink",
  },
];

export const PAYMENT_METHODS = [
  { name: "VISA", color: "#1A1F71" },
  { name: "Mastercard", color: "#EB001B" },
  { name: "AMEX", color: "#006FCF" },
  { name: "UnionPay", color: "#00447C" },
  { name: "DBBL Nexus", color: "#1E5631" },
  { name: "bKash", color: "#E2136E" },
  { name: "Nagad", color: "#F7941D" },
  { name: "Rocket", color: "#8C3494" },
  { name: "upay", color: "#0054A6" },
  { name: "Tap", color: "#00A651" },
  { name: "OK Wallet", color: "#E31E24" },
  { name: "MYCash", color: "#0072BC" },
  { name: "Citytouch", color: "#C8102E" },
  { name: "BRAC Bank", color: "#0057A6" },
  { name: "AB Bank", color: "#D9232E" },
  { name: "MTB", color: "#008C45" },
  { name: "Islami Bank", color: "#006A4E" },
  { name: "iPay", color: "#009999" },
];
