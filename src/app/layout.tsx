import type { Metadata } from "next";
import { Montserrat, Playfair_Display, Cormorant_Garamond } from "next/font/google";
import { FacebookPixel } from "@/components/FacebookPixel";
import { StoreProvider } from "@/components/StoreContext";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-script",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["italic", "normal"],
});

export const metadata: Metadata = {
  title: "CYOS — Create Your Own Style | Online Fashion Brand in Bangladesh",
  description:
    "CYOS, the leading online fashion brand in Bangladesh, offering trendy and effortless style for men, women, teenagers, and kids.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${playfair.variable} ${cormorant.variable}`}
    >
      <body>
        <StoreProvider>
          <FacebookPixel />
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}
