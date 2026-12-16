"use client";

import { useCallback, useEffect, useState } from "react";
import { History, Gift, ChevronRight, Pencil, LogOut } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useStore } from "@/components/StoreContext";
import styles from "./dashboard.module.css";

interface OrderRecord {
  id: string;
  orderNumber: string;
  totalBdt: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  items: { id: string; title: string; size: string; quantity: number }[];
}

interface VoucherRecord {
  id: string;
  code: string;
  discountPercent: number | null;
  discountBdt: number | null;
}

export default function UserDashboardPage() {
  const { user, refreshUser, refreshCart } = useStore();
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("Bangladesh");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [activePanel, setActivePanel] = useState<"history" | "vouchers" | null>(
    null
  );

  const loadProfileData = useCallback(async () => {
    const res = await fetch("/api/user/profile");
    if (res.ok) {
      const data = await res.json();
      setName(data.user.name || "");
      setPhone(data.user.phone || "");
      setEmail(data.user.email || "");
      setCountry(data.user.country || "Bangladesh");
      setDistrict(data.user.district || "");
      setAddress(data.user.address || "");
      setOrders(data.user.orders ?? []);
      setVouchers(data.vouchers ?? []);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadProfileData();
    }
  }, [user, loadProfileData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const endpoint =
      authMode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      authMode === "login"
        ? { phone: authPhone, password: authPassword }
        : {
            name: authName,
            phone: authPhone,
            email: authEmail,
            password: authPassword,
          };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Authentication failed");
      return;
    }

    await refreshUser();
    await refreshCart();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "POST" });
    await refreshUser();
    await refreshCart();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError("");
    const res = await fetch("/api/user/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, email, country, district, address }),
    });
    const data = await res.json();
    if (!res.ok) {
      setSaveError(data.error || "Failed to save profile");
      return;
    }
    await refreshUser();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Permanently delete your account and all your content?")) {
      return;
    }
    await fetch("/api/user/profile", { method: "DELETE" });
    await refreshUser();
    await refreshCart();
  };

  const initials = (name || user?.name || "CU")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <Header />
      <main className={styles.container}>
        {!user ? (
          <div style={{ maxWidth: 440, margin: "24px auto" }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, marginBottom: 16 }}>
              {authMode === "login" ? "Login to CYOS" : "Create CYOS Account"}
            </h1>

            <form className={styles.form} onSubmit={handleAuthSubmit}>
              {authMode === "register" && (
                <>
                  <div className={styles.field}>
                    <label className={styles.label}>
                      Full Name <span className={styles.required}>*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="Enter your name"
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.field}>
                    <label className={styles.label}>Email</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="Enter your email"
                      className={styles.input}
                    />
                  </div>
                </>
              )}

              <div className={styles.field}>
                <label className={styles.label}>
                  Phone <span className={styles.required}>*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={authPhone}
                  onChange={(e) => setAuthPhone(e.target.value)}
                  placeholder="8801760048857"
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  Password <span className={styles.required}>*</span>
                </label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Enter password"
                  className={styles.input}
                />
              </div>

              {authError && (
                <p style={{ color: "#c62828", fontSize: 12.5 }}>{authError}</p>
              )}

              <button
                type="submit"
                className={styles.saveBtn}
                style={{ width: "100%" }}
              >
                {authMode === "login" ? "Log In" : "Register"}
              </button>
            </form>

            <div
              style={{
                marginTop: 16,
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12.5,
              }}
            >
              <button
                type="button"
                style={{
                  background: "none",
                  border: "none",
                  textDecoration: "underline",
                  color: "#3b1e4d",
                  fontWeight: 600,
                }}
                onClick={() =>
                  setAuthMode((m) => (m === "login" ? "register" : "login"))
                }
              >
                {authMode === "login"
                  ? "New to CYOS? Create account"
                  : "Already have an account? Log in"}
              </button>

              {authMode === "login" && (
                <button
                  type="button"
                  style={{
                    background: "none",
                    border: "none",
                    textDecoration: "underline",
                    color: "#555",
                  }}
                  onClick={() => {
                    setAuthPhone("8801760048857");
                    setAuthPassword("cyos1234");
                  }}
                >
                  Fill Demo User
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className={styles.profileHeader}>
              <div className={styles.profileLeft}>
                <div className={styles.avatar}>{initials}</div>
                <div>
                  <h1 className={styles.userName}>{name || user.name}</h1>
                  <p className={styles.userPhone}>{phone || user.phone}</p>
                </div>
              </div>

              <div className={styles.profileActions}>
                <button type="button" className={styles.editBtn}>
                  <Pencil size={13} />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  className={styles.logoutBtn}
                  onClick={handleLogout}
                >
                  <LogOut size={13} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>

            <div className={styles.menuList}>
              <button
                type="button"
                className={styles.menuBtn}
                onClick={() =>
                  setActivePanel((prev) =>
                    prev === "history" ? null : "history"
                  )
                }
              >
                <span className={styles.menuLeft}>
                  <History size={17} />
                  <span>Purchase History ({orders.length})</span>
                </span>
                <ChevronRight size={16} />
              </button>

              {activePanel === "history" && (
                <div className={styles.drawerContent}>
                  {orders.length === 0 ? (
                    <p>No orders placed yet.</p>
                  ) : (
                    orders.map((ord) => (
                      <div key={ord.id} style={{ marginBottom: 8 }}>
                        <strong>{ord.orderNumber}</strong> —{" "}
                        {ord.items
                          .map((i) => `${i.title} (${i.size}) × ${i.quantity}`)
                          .join(", ")}{" "}
                        · ৳{ord.totalBdt.toLocaleString()} ·{" "}
                        <span style={{ textTransform: "capitalize" }}>
                          {ord.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              <button
                type="button"
                className={styles.menuBtn}
                onClick={() =>
                  setActivePanel((prev) =>
                    prev === "vouchers" ? null : "vouchers"
                  )
                }
              >
                <span className={styles.menuLeft}>
                  <Gift size={17} />
                  <span>Gift Vouchers ({vouchers.length})</span>
                </span>
                <ChevronRight size={16} />
              </button>

              {activePanel === "vouchers" && (
                <div className={styles.drawerContent}>
                  {vouchers.length === 0 ? (
                    <p>No active vouchers available.</p>
                  ) : (
                    vouchers.map((v) => (
                      <div key={v.id}>
                        Active Voucher: <strong>{v.code}</strong> —{" "}
                        {v.discountPercent
                          ? `${v.discountPercent}% off`
                          : `৳${v.discountBdt} off`}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <form className={styles.form} onSubmit={handleSave}>
              <div className={styles.field}>
                <label className={styles.label}>
                  Name <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  Phone <span className={styles.required}>*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label}>Country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={styles.select}
                >
                  <option value="Bangladesh">Bangladesh</option>
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  District <span className={styles.required}>*</span>
                </label>
                <select
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className={styles.select}
                >
                  <option value="">Select an option...</option>
                  <option value="Dhaka">Dhaka</option>
                  <option value="Chattogram">Chattogram</option>
                  <option value="Sylhet">Sylhet</option>
                  <option value="Rajshahi">Rajshahi</option>
                  <option value="Khulna">Khulna</option>
                  <option value="Barishal">Barishal</option>
                  <option value="Rangpur">Rangpur</option>
                  <option value="Mymensingh">Mymensingh</option>
                </select>
              </div>

              <div className={styles.field}>
                <label className={styles.label}>
                  Address <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House number and street name"
                  className={styles.input}
                />
              </div>

              {saveError && (
                <p style={{ color: "#c62828", fontSize: 12.5 }}>{saveError}</p>
              )}

              <div className={styles.saveRow}>
                <button type="submit" className={styles.saveBtn}>
                  Save address
                </button>
              </div>

              {saved && (
                <p className={styles.savedToast}>Address saved successfully!</p>
              )}
            </form>

            <section className={styles.deleteSection}>
              <h2 className={styles.deleteTitle}>Delete your account</h2>
              <p className={styles.deleteDesc}>
                Permanently delete your account and all of your content
              </p>
              <button
                type="button"
                className={styles.deleteBtn}
                onClick={handleDeleteAccount}
              >
                Delete account
              </button>
            </section>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
