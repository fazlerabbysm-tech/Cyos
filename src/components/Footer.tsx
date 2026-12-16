"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { CyosLogo } from "./CyosLogo";
import { PAYMENT_METHODS } from "@/data/homepage";
import styles from "./Footer.module.css";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  return (
    <>
      {/* Payment Methods Strip */}
      <section className={styles.paymentSection} aria-label="Payment Methods">
        <div className={styles.paymentInner}>
          <span className={styles.payWithLabel}>Pay With</span>
          <div className={styles.paymentGrid}>
            {PAYMENT_METHODS.map((pm) => (
              <span
                key={pm.name}
                className={styles.payBadge}
                style={{ color: pm.color }}
              >
                {pm.name}
              </span>
            ))}
          </div>
          <div className={styles.sslCommerz}>
            <span>Verified By</span>
            <strong>SSLCommerz</strong>
          </div>
        </div>
      </section>

      {/* Deep Purple Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerMain}>
          {/* Brand Bio & Newsletter */}
          <div className={styles.brandCol}>
            <div>
              <CyosLogo variant="dark" size="lg" />
            </div>
            <p className={styles.brandBio}>
              CYOS, the leading Online fashion brand in Bangladesh, is synonymous
              with trendy and effortless style. Offering value fashion for men,
              women, teenagers and kids, CYOS designs statement-making
              accessories and lifestyle products inspired by global fashion
              trends. Ensuring value-conscious fashion for all, CYOS creates a
              delightful shopping experience through its well-designed stores,
              providing a relaxed and pleasing atmosphere. CYOS has become one of
              the most preferred online shopping destinations by delivering
              quality fashion through online shopping in Bangladesh.
            </p>

            <div className={styles.newsletterCol}>
              <h3 className={styles.colHeading}>SUBSCRIBE TO OUR EMAILS</h3>
              <p className={styles.newsletterSub}>
                Subscribe to our newsletter to get new collection updates.
              </p>
              <form className={styles.newsletterForm} onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className={styles.newsletterInput}
                />
                <button type="submit" className={styles.newsletterBtn}>
                  JOIN
                </button>
              </form>
              {subscribed && (
                <p className={styles.newsletterMsg}>
                  Thank you for subscribing to CYOS updates!
                </p>
              )}
            </div>
          </div>

          {/* KNOW US */}
          <div className={styles.footerLinksCol}>
            <h3 className={styles.colHeading}>KNOW US</h3>
            <Link href="/join-us" className={styles.footerLink}>
              JOIN US
            </Link>
            <Link href="/about" className={styles.footerLink}>
              WHO WE ARE
            </Link>
            <Link href="/club" className={styles.footerLink}>
              CYOS CLUB FB
            </Link>
            <Link href="/shipping" className={styles.footerLink}>
              SHIPPING &amp; CHARGES
            </Link>
          </div>

          {/* HELP */}
          <div className={styles.footerLinksCol}>
            <h3 className={styles.colHeading}>HELP</h3>
            <Link href="/privacy" className={styles.footerLink}>
              PRIVACY POLICY
            </Link>
            <Link href="/returns" className={styles.footerLink}>
              RETURN &amp; EXCHANGE
            </Link>
            <Link href="/terms" className={styles.footerLink}>
              TERMS &amp; CONDITIONS
            </Link>
            <Link href="/support" className={styles.footerLink}>
              CUSTOMER SERVICE
            </Link>
          </div>

          {/* CONTACT INFO & SOCIAL */}
          <div className={styles.footerLinksCol}>
            <h3 className={styles.colHeading}>CONTACT INFO</h3>
            <div className={styles.contactItem}>
              <Phone size={14} />
              <span>+880 1700-563958</span>
            </div>
            <div className={styles.contactItem}>
              <Mail size={14} />
              <span>cyosstyle01@gmail.com</span>
            </div>
            <div className={styles.contactItem}>
              <MapPin size={14} />
              <span>Priyo Prangon, Paribagh Dhaka, Bangladesh</span>
            </div>

            <div className={styles.socialBlock}>
              <span className={styles.socialHeading}>STAY CONNECTED</span>
              <div className={styles.socialIcons}>
                <a
                  href="#facebook"
                  aria-label="CYOS Facebook"
                  className={styles.socialLink}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                  </svg>
                </a>
                <a
                  href="#instagram"
                  aria-label="CYOS Instagram"
                  className={styles.socialLink}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>
                <a
                  href="#whatsapp"
                  aria-label="CYOS WhatsApp"
                  className={styles.socialLink}
                >
                  <MessageCircle size={15} />
                </a>
                <a
                  href="#youtube"
                  aria-label="CYOS YouTube"
                  className={styles.socialLink}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.copyrightBar}>
          COPYRIGHT ©2023 CYOS. ALL RIGHTS RESERVED
        </div>
      </footer>
    </>
  );
}
