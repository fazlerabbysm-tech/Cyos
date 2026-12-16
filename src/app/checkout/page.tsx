"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useStore } from "@/components/StoreContext";
import { trackFbEvent } from "@/lib/fbpixel";
import styles from "./checkout.module.css";

interface CartItemRow {
  id: string;
  size: string;
  quantity: number;
  product: {
    id: string;
    title: string;
    sku: string;
    priceBdt: number;
    salePriceBdt: number | null;
  };
}

function CheckoutInner() {
  const searchParams = useSearchParams();
  const statusParam = searchParams.get("status");
  const orderParam = searchParams.get("order");
  const voucherParam = searchParams.get("voucher") || "";

  const { user, refreshCart } = useStore();
  const [items, setItems] = useState<CartItemRow[]>([]);
  const [subtotalBdt, setSubtotalBdt] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "SSLCOMMERZ">("COD");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<string | null>(
    statusParam === "success" && orderParam ? orderParam : null
  );

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setCustomerPhone((prev) => prev || user.phone);
      setDistrict((prev) => user.district || prev);
      setAddress((prev) => prev || user.address || "");
    }
  }, [user]);

  useEffect(() => {
    fetch("/api/cart")
      .then((r) => r.json())
      .then((data) => {
        setItems(data.items ?? []);
        setSubtotalBdt(data.subtotalBdt ?? 0);
        if ((data.items ?? []).length > 0) {
          trackFbEvent("InitiateCheckout", {
            value: data.subtotalBdt ?? 0,
            currency: "BDT",
            num_items: data.count ?? 1,
          });
        }
      })
      .catch(() => {});
  }, []);

  const deliveryBdt =
    subtotalBdt >= 3000 ? 0 : district === "Dhaka" ? 60 : 120;
  const totalBdt = subtotalBdt + deliveryBdt;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          district,
          address,
          paymentMethod,
          voucherCode: voucherParam || undefined,
          items: items.map((i) => ({
            productId: i.product.id,
            size: i.size,
            quantity: i.quantity,
          })),
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || "Failed to place order");
        setSubmitting(false);
        return;
      }

      const createdOrder = orderData.order;

      trackFbEvent("Purchase", {
        value: createdOrder.totalBdt,
        currency: "BDT",
        content_ids: items.map((i) => i.product.sku),
        content_type: "product",
      });

      await fetch("/api/cart", { method: "DELETE" });
      await refreshCart();

      if (paymentMethod === "SSLCOMMERZ") {
        const payRes = await fetch("/api/payment/sslcommerz/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: createdOrder.id }),
        });
        const payData = await payRes.json();
        if (payData.gatewayUrl) {
          window.location.href = payData.gatewayUrl;
          return;
        }
      }

      setConfirmedOrder(createdOrder.orderNumber);
    } catch {
      setError("Network error while placing order");
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <main className={styles.container}>
        <div className={styles.statusCard}>
          <h1>Order Confirmed!</h1>
          <p>
            Thank you for shopping with <strong>CYOS</strong>. Your order{" "}
            <strong>{confirmedOrder}</strong> has been placed.
          </p>
          <Link href="/dashboard" className={styles.primaryBtn}>
            View Order History
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.container}>
      <h1 className={styles.heading}>Checkout</h1>

      {items.length === 0 ? (
        <div className={styles.statusCard}>
          <p>Your bag is empty. Add items before checking out.</p>
          <Link href="/new-arrival" className={styles.primaryBtn}>
            Shop Now
          </Link>
        </div>
      ) : (
        <form className={styles.layout} onSubmit={handlePlaceOrder}>
          <div className={styles.formCard}>
            <h2>Shipping Details</h2>

            <div className={styles.field}>
              <label className={styles.label}>Full Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter your name"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Phone Number *</label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>District *</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={styles.select}
              >
                <option value="Dhaka">Dhaka (৳60 Delivery)</option>
                <option value="Chattogram">Chattogram (৳120 Delivery)</option>
                <option value="Sylhet">Sylhet (৳120 Delivery)</option>
                <option value="Rajshahi">Rajshahi (৳120 Delivery)</option>
                <option value="Khulna">Khulna (৳120 Delivery)</option>
                <option value="Barishal">Barishal (৳120 Delivery)</option>
                <option value="Rangpur">Rangpur (৳120 Delivery)</option>
                <option value="Mymensingh">Mymensingh (৳120 Delivery)</option>
              </select>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Delivery Address *</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House, Road, Area"
                className={styles.input}
              />
            </div>

            <div className={styles.paymentOptions}>
              <label className={styles.paymentOption}>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "COD"}
                  onChange={() => setPaymentMethod("COD")}
                />
                <span>Cash on Delivery (COD)</span>
              </label>

              <label className={styles.paymentOption}>
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === "SSLCOMMERZ"}
                  onChange={() => setPaymentMethod("SSLCOMMERZ")}
                />
                <span>Pay Online via SSLCommerz (bKash, Nagad, Rocket, Cards)</span>
              </label>
            </div>
          </div>

          <aside className={styles.summaryCard}>
            <h2>Order Summary</h2>
            {items.map((item) => (
              <div key={item.id} className={styles.summaryRow}>
                <span>
                  {item.product.title} ({item.size}) × {item.quantity}
                </span>
                <span>
                  ৳{" "}
                  {(
                    (item.product.salePriceBdt ?? item.product.priceBdt) *
                    item.quantity
                  ).toLocaleString()}
                </span>
              </div>
            ))}

            <hr />
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>৳ {subtotalBdt.toLocaleString()}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Delivery ({district})</span>
              <span>{deliveryBdt === 0 ? "FREE" : `৳ ${deliveryBdt}`}</span>
            </div>
            <div className={styles.summaryRow} style={{ fontSize: 16 }}>
              <strong>Total</strong>
              <strong>৳ {totalBdt.toLocaleString()}</strong>
            </div>

            {error && <p className={styles.errorMsg}>{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className={styles.primaryBtn}
            >
              {submitting ? "Processing..." : "Place Order"}
            </button>
          </aside>
        </form>
      )}
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <>
      <Header />
      <Suspense fallback={<div style={{ padding: 40 }}>Loading checkout...</div>}>
        <CheckoutInner />
      </Suspense>
      <Footer />
    </>
  );
}
