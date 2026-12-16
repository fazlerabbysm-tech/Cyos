import { InfoPage } from "@/components/InfoPage";

export default function TermsPage() {
  return (
    <InfoPage
      title="Terms & Conditions"
      paragraphs={[
        "All prices on CYOS are listed in Bangladeshi Taka (BDT / ৳) and include applicable VAT.",
        "Product colors may slightly vary depending on your device's screen resolution and studio lighting.",
      ]}
    />
  );
}
