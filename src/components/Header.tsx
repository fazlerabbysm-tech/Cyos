"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, User, Heart, X, Plus, Minus } from "lucide-react";
import { CyosLogo } from "./CyosLogo";
import { useStore } from "./StoreContext";
import { trackFbEvent } from "@/lib/fbpixel";
import { DESKTOP_NAV_LINKS, MOBILE_DRAWER_ITEMS } from "@/data/homepage";
import styles from "./Header.module.css";

interface SearchSuggestion {
  id: string;
  slug: string;
  title: string;
  category: string;
  priceBdt: number;
  salePriceBdt: number | null;
  image: string;
}

export function Header() {
  const router = useRouter();
  const { cartCount, user } = useStore();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const desktopSearchRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        desktopSearchRef.current &&
        !desktopSearchRef.current.contains(target) &&
        (!mobileSearchRef.current || !mobileSearchRef.current.contains(target))
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(q)}&limit=6`,
          { signal: controller.signal, cache: "no-store" }
        );
        const data = await res.json();
        if (Array.isArray(data.products)) {
          setSuggestions(data.products);
        }
      } catch {
        // ignore aborted or network errors
      } finally {
        setIsSearching(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery]);

  const toggleExpand = (label: string) => {
    setExpandedItem((prev) => (prev === label ? null : label));
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    trackFbEvent("Search", { search_string: q });
    setShowSuggestions(false);
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  const handleSuggestionClick = (slug: string) => {
    setShowSuggestions(false);
    setSearchOpen(false);
    router.push(`/product/${slug}`);
  };

  const renderSuggestionsDropdown = () => {
    const q = searchQuery.trim();
    if (!showSuggestions || !q) return null;

    return (
      <div className={styles.searchDropdown} role="listbox" aria-label="Search suggestions">
        {isSearching && suggestions.length === 0 ? (
          <div className={styles.searchEmpty}>Searching...</div>
        ) : suggestions.length === 0 ? (
          <div className={styles.searchEmpty}>No matching products found</div>
        ) : (
          <>
            {suggestions.map((item) => {
              const displayPrice = item.salePriceBdt ?? item.priceBdt;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={false}
                  className={styles.searchItem}
                  onClick={() => handleSuggestionClick(item.slug)}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className={styles.searchThumb}
                  />
                  <div className={styles.searchMeta}>
                    <span className={styles.searchTitle}>{item.title}</span>
                    <span className={styles.searchSub}>
                      {item.category} · ৳ {displayPrice.toLocaleString()}
                    </span>
                  </div>
                </button>
              );
            })}
            <Link
              href={`/search?q=${encodeURIComponent(q)}`}
              className={styles.searchViewAll}
              onClick={() => {
                setShowSuggestions(false);
                setSearchOpen(false);
              }}
            >
              View all results for &ldquo;{q}&rdquo;
            </Link>
          </>
        )}
      </div>
    );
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
          <Link
            href="/cart"
            className={`${styles.iconBtn} ${styles.bagWrap}`}
            aria-label="Shopping bag"
          >
            <ShoppingBag size={20} strokeWidth={1.6} />
            {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div ref={mobileSearchRef} className={styles.mobileSearchWrap}>
          <form className={styles.mobileSearchBar} onSubmit={handleSearchSubmit}>
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Search products, categories..."
              className={styles.mobileSearchInput}
              autoComplete="off"
            />
            <button
              type="submit"
              className={styles.iconBtn}
              aria-label="Submit search"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              aria-label="Close search"
              onClick={() => {
                setSearchOpen(false);
                setShowSuggestions(false);
              }}
            >
              <X size={18} />
            </button>
          </form>
          {renderSuggestionsDropdown()}
        </div>
      )}

      {/* Desktop Header (New_Arrival.png / Shop_All_Sale.png) */}
      <div className={styles.desktopHeader}>
        <div className={styles.desktopTopRow}>
          <div ref={desktopSearchRef} className={styles.desktopSearchWrap}>
            <form
              className={styles.desktopSearchForm}
              onSubmit={handleSearchSubmit}
            >
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setShowSuggestions(false);
                }}
                placeholder="Search Products"
                className={styles.desktopSearchInput}
                autoComplete="off"
              />
              <button
                type="submit"
                className={styles.desktopSearchBtn}
                aria-label="Search"
              >
                <Search size={17} strokeWidth={1.6} />
              </button>
            </form>
            {renderSuggestionsDropdown()}
          </div>

          <CyosLogo variant="dark" size="md" />

          <div className={styles.desktopRightIcons}>
            <Link
              href="/dashboard"
              className={styles.desktopIconLink}
              aria-label={user ? `Account (${user.name})` : "Account"}
            >
              <User size={20} strokeWidth={1.5} />
            </Link>
            <Link
              href="/cart"
              className={`${styles.desktopIconLink} ${styles.bagWrap}`}
              aria-label="Shopping Bag"
            >
              <ShoppingBag size={20} strokeWidth={1.5} />
              {cartCount > 0 && <span className={styles.cartBadge}>{cartCount}</span>}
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
