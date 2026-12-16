"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useStore } from "@/components/StoreContext";
import styles from "./cart.module.css";

interface CartProduct {
  id: string;
  slug: string;
  title: string;
  priceBdt: number;
  salePriceBdt: number | null;
  image: string;
}

interface CartRow {
  id: string;
  size: string;
  quantity: number;
  product: CartProduct;
}

export default function CartPage() {
  const { refreshCart } = useStore();
  const [items, setItems] = useState<CartRow[]>([]);
  const [subtotalBdt, setSubtotalBdt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [voucherCode, setVoucherCode] = useState("");
  const [discountBdt, setDiscountBdt] = useState(0);
  const [voucherMsg, setVoucherMsg] = useState("");

  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/cart");
      if (res.ok) {
        const data = await res.json();
        setItems(data.items ?? []);
        setSubtotalBdt(data.subtotalBdt ?? 0);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const updateQty = async (itemId: string, quantity: number) => {
    if (quantity < 1) return;
    await fetch("/api/cart", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ itemId, quantity }),
    });
    await loadCart();
    await refreshCart();
  };

  const removeItem = async (itemId: string) => {
    await fetch(`/api/cart?itemId=${encodeURIComponent(itemId)}`, {
      method: "DELETE",
    });
    await loadCart();
    await refreshCart();
  };

  const applyVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setVoucherMsg("");
    const res = await fetch("/api/vouchers/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: voucherCode, subtotalBdt }),
    });
    const data = await res.json();
    if (res.ok && data.valid) {
      setDiscountBdt(data.discountBdt);
      setVoucherMsg(`Applied ${data.code}: -৳${data.discountBdt}`);
    } else {
      setDiscountBdt(0);
      setVoucherMsg(data.error || "Invalid voucher");
    }
  };

  const finalTotal = Math.max(subtotalBdt - discountBdt, 0);

  return (
    <>
      <Header />
      <main className={styles.container}>
        <h1 className={styles.heading}>Shopping Bag</h1>

        {loading ? (
          <p>Loading your bag...</p>
        ) : items.length === 0 ? (
          <div className={styles.emptyBox}>
            <p>Your CYOS shopping bag is currently empty.</p>
            <Link href="/new-arrival" className={styles.shopLink}>
              Explore New Arrivals
            </Link>
          </div>
        ) : (
          <div className={styles.layout}>
            <div className={styles.itemList}>
              {items.map((item) => {
                const unit = item.product.salePriceBdt ?? item.product.priceBdt;
                return (
                  <div key={item.id} className={styles.itemCard}>
                    <img
                      src={item.product.image}
                      alt={item.product.title}
                      className={styles.itemImg}
                    />
                    <div className={styles.itemInfo}>
                      <div>
                        <Link
                          href={`/product/${item.product.slug}`}
                          className={styles.itemTitle}
                        >
                          {item.product.title}
                        </Link>
                        <p className={styles.itemMeta}>
                          Size: <strong>{item.size}</strong> · ৳{unit.toLocaleString()} each
                        </p>
                      </div>

                      <div className={styles.itemActions}>
                        <div className={styles.qtyControls}>
                          <button
                            type="button"
                            className={styles.qtyBtn}
                            onClick={() => updateQty(item.id, item.quantity - 1)}
                          >
                            −
                          </button>
                          <span className={styles.qtyVal}>{item.quantity}</span>
                          <button
                            type="button"
                            className={styles.qtyBtn}
                            onClick={() => updateQty(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className={styles.removeBtn}
                          onClick={() => removeItem(item.id)}
                        >
                          <Trash2 size={14} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className={styles.summaryCard}>
              <h2 className={styles.summaryTitle}>Order Summary</h2>
              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <strong>৳ {subtotalBdt.toLocaleString()}</strong>
              </div>
              {discountBdt > 0 && (
                <div className={styles.summaryRow}>
                  <span>Discount</span>
                  <strong>- ৳ {discountBdt.toLocaleString()}</strong>
                </div>
              )}
              <div className={styles.summaryRow}>
                <span>Delivery</span>
                <span>
                  {subtotalBdt >= 3000 ? "FREE" : "Calculated at checkout"}
                </span>
              </div>

              <form className={styles.voucherRow} onSubmit={applyVoucher}>
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value)}
                  placeholder="Voucher (e.g. CYOSWELCOME10)"
                  className={styles.voucherInput}
                />
                <button type="submit" className={styles.voucherBtn}>
                  Apply
                </button>
              </form>
              {voucherMsg && <p className={styles.voucherMsg}>{voucherMsg}</p>}

              <div className={styles.summaryRow} style={{ fontSize: 16 }}>
                <strong>Estimated Total</strong>
                <strong>৳ {finalTotal.toLocaleString()}</strong>
              </div>

              <Link
                href={`/checkout${
                  voucherCode && discountBdt > 0
                    ? `?voucher=${encodeURIComponent(voucherCode.trim().toUpperCase())}`
                    : ""
                }`}
                className={styles.checkoutBtn}
              >
                Proceed to Checkout
              </Link>
            </aside>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
