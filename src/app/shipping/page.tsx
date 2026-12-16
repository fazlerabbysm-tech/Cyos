import { InfoPage } from "@/components/InfoPage";

export default function ShippingPage() {
  return (
    <InfoPage
      title="Shipping & Charges"
      paragraphs={[
        "Inside Dhaka City: Standard delivery charge is ৳60 (estimated 1–2 business days).",
        "Outside Dhaka (Nationwide Bangladesh): Delivery charge is ৳120 (estimated 2–4 business days).",
        "Free Delivery: Enjoy FREE nationwide delivery on all orders of ৳3,000 or more!",
      ]}
    />
  );
}
