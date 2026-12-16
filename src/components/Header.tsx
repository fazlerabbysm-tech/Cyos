"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, User, Heart, X, Plus, Minus } from "lucide-react";
import { CyosLogo } from "./CyosLogo";
import { DESKTOP_NAV_LINKS, MOBILE_DRAWER_ITEMS } from "@/data/homepage";
import styles from "./Header.module.css";

export function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const toggleExpand = (label: string) => {
    setExpandedItem((prev) => (prev === label ? null : label));
  };

  return (
    <header className={styles.headerWrapper}>
      {/* Mobile Announcement Bar */}
      <div className={styles.announcementBar}>
        Sale: up to 70% off -{" "}
        <Link href="/sale" className={styles.announcementLink}>
          Shop now
        </Link>
      </div>

      {/* Mobile Main Bar (Front_Page.png) */}
      <div className={styles.mobileBar}>
        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Open menu"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu size={22} strokeWidth={1.6} />
        </button>

        <CyosLogo variant="light" size="sm" />

        <div className={styles.mobileActions}>
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Search products"
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            <Search size={20} strokeWidth={1.6} />
          </button>
          <Link href="/cart" className={styles.iconBtn} aria-label="Shopping bag">
            <ShoppingBag size={20} strokeWidth={1.6} />
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className={styles.mobileSearchBar}>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products, categories..."
            className={styles.mobileSearchInput}
          />
          <button
            type="button"
            className={styles.iconBtn}
            aria-label="Close search"
            onClick={() => setSearchOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Desktop Header (New_Arrival.png / Shop_All_Sale.png) */}
      <div className={styles.desktopHeader}>
        <div className={styles.desktopTopRow}>
          <form
            className={styles.desktopSearchForm}
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Products"
              className={styles.desktopSearchInput}
            />
            <button
              type="submit"
              className={styles.desktopSearchBtn}
              aria-label="Search"
            >
              <Search size={17} strokeWidth={1.6} />
            </button>
          </form>

          <CyosLogo variant="dark" size="md" />

          <div className={styles.desktopRightIcons}>
            <Link href="/dashboard" className={styles.desktopIconLink} aria-label="Account">
              <User size={20} strokeWidth={1.5} />
            </Link>
            <Link href="/cart" className={styles.desktopIconLink} aria-label="Shopping Bag">
              <ShoppingBag size={20} strokeWidth={1.5} />
            </Link>
            <Link href="/wishlist" className={styles.desktopIconLink} aria-label="Wishlist">
              <Heart size={20} strokeWidth={1.5} />
            </Link>
          </div>
        </div>

        <div className={styles.desktopAnnouncement}>
          Sale: up to 70% off -{" "}
          <Link href="/sale" className={styles.announcementLink}>
            Shop now
          </Link>
        </div>
      </div>

      {/* Desktop Peach Category Nav */}
      <nav className={styles.desktopNavBar} aria-label="Main Categories">
        <ul className={styles.desktopNavList}>
          {DESKTOP_NAV_LINKS.map((item) => (
            <li key={item.label}>
              <Link
                href={item.href}
                className={`${styles.desktopNavLink} ${
                  item.highlight ? styles.desktopNavLinkHighlight : ""
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile Slide-Out Menu Drawer (Menu.png) */}
      {drawerOpen && (
        <div
          className={styles.drawerBackdrop}
          onClick={() => setDrawerOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className={styles.drawerPanel}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.drawerTop}>
              <button
                type="button"
                className={styles.drawerCloseBtn}
                aria-label="Close menu"
                onClick={() => setDrawerOpen(false)}
              >
                <X size={24} strokeWidth={1.5} />
              </button>
            </div>

            <ul className={styles.drawerList}>
              {MOBILE_DRAWER_ITEMS.map((item) => {
                const isExpanded = expandedItem === item.label;
                return (
                  <li key={item.label} className={styles.drawerItem}>
                    <div className={styles.drawerRow}>
                      <Link
                        href={item.href}
                        onClick={() => setDrawerOpen(false)}
                      >
                        {item.label}
                      </Link>
                      <button
                        type="button"
                        className={styles.drawerExpandBtn}
                        aria-label={`Toggle ${item.label}`}
                        onClick={() => toggleExpand(item.label)}
                      >
                        {isExpanded ? <Minus size={16} /> : <Plus size={16} />}
                      </button>
                    </div>
                    {isExpanded && (
                      <ul className={styles.drawerSubList}>
                        {item.subItems.map((sub) => (
                          <li key={sub}>
                            <Link
                              href={item.href}
                              className={styles.drawerSubLink}
                              onClick={() => setDrawerOpen(false)}
                            >
                              {sub}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className={styles.drawerFooter}>
              <Link
                href="/dashboard"
                className={styles.drawerLoginLink}
                onClick={() => setDrawerOpen(false)}
              >
                <span>Login</span>
                <User size={18} strokeWidth={1.6} />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
