import { InfoPage } from "@/components/InfoPage";

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Privacy Policy"
      paragraphs={[
        "CYOS respects your privacy. Personal information collected during checkout or account registration (name, phone number, district, and delivery address) is used solely to fulfill your orders and provide customer support.",
        "Online payments are processed securely through SSLCommerz. CYOS never stores your card or mobile banking PINs.",
      ]}
    />
  );
}
