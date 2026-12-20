"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { CyosLogo } from "./CyosLogo";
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
      {/* Deep Purple Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerMain}>
          {/* Large Brand Logo, Newsletter & Socials */}
          <div className={styles.brandCol}>
            <div className={styles.logoWrap}>
              <CyosLogo variant="dark" size="xl" />
            </div>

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

            <div className={styles.socialIcons}>
              <a
                href="#facebook"
                aria-label="CYOS Facebook"
                className={styles.socialPlainLink}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                </svg>
              </a>
              <a
                href="#instagram"
                aria-label="CYOS Instagram"
                className={styles.socialPlainLink}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="#tiktok"
                aria-label="CYOS TikTok"
                className={styles.socialPlainLink}
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
              </a>
              <a
                href="#whatsapp"
                aria-label="CYOS WhatsApp"
                className={styles.socialPlainLink}
              >
                <MessageCircle size={19} />
              </a>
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

          {/* CONTACT INFO */}
          <div className={styles.footerLinksCol}>
            <h3 className={styles.colHeading}>CONTACT INFO</h3>
            <div className={styles.contactItem}>
              <Mail size={14} />
              <span>cyosstyle01@gmail.com</span>
            </div>
            <div className={styles.contactItem}>
              <Phone size={14} />
              <span>+880 1700-563958</span>
            </div>
            <div className={styles.contactItem}>
              <MapPin size={14} />
              <span>Priyo Prangon, Paribagh Dhaka, Bangladesh</span>
            </div>
          </div>
        </div>

        <div className={styles.copyrightBar}>
          COPYRIGHT ©2026 CYOS. ALL RIGHTS RESERVED. | MANAGED BY{" "}
          <a
            href="https://cynlex.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ textDecoration: "underline", fontWeight: 700 }}
          >
            CYNLEX
          </a>
        </div>
      </footer>
    </>
  );
}
