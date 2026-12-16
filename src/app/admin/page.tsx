"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { useStore } from "@/components/StoreContext";
import styles from "./admin.module.css";

interface AdminProduct {
  id: string;
  slug: string;
  title: string;
  priceBdt: number;
  salePriceBdt: number | null;
  sku: string;
  collection: string;
  category: string;
  image: string;
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  district: string;
  totalBdt: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  items: { id: string; title: string; size: string; quantity: number }[];
}

const IMAGE_PRESETS = [
  { label: "Teal Floral Shrug", url: "/images/new-arrival-shrug.jpg" },
  { label: "Red Floral Shrug", url: "/images/sale-shrug-red.jpg" },
  { label: "Pink Karchupi Kameez", url: "/images/sale-kameez-pink.jpg" },
  { label: "Black Karchupi Kameez", url: "/images/sale-kameez-black.jpg" },
  { label: "Coral Abaya", url: "/images/cat-abaya.jpg" },
  { label: "Leopard Tunic Shirt", url: "/images/cat-shirt.jpg" },
  { label: "Red Painted Shirt", url: "/images/sale-shirt-red.jpg" },
  { label: "Pink Painted Shirt", url: "/images/sale-shirt-pink.jpg" },
];

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "FREE"];

export default function AdminDashboardPage() {
  const { user, refreshUser } = useStore();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  // Add Product Form State
  const [title, setTitle] = useState("");
  const [priceBdt, setPriceBdt] = useState("");
  const [salePriceBdt, setSalePriceBdt] = useState("");
  const [sku, setSku] = useState("");
  const [color, setColor] = useState("Multi");
  const [category, setCategory] = useState("Women / Kameez");
  const [collection, setCollection] = useState<
    "new-arrival" | "sale" | "women" | "men" | "kids"
  >("new-arrival");
  const [image, setImage] = useState("/images/sale-kameez-pink.jpg");
  const [description, setDescription] = useState("");
  const [sizes, setSizes] = useState<string[]>(["S", "M", "L", "XL"]);
  const [productMsg, setProductMsg] = useState("");
  const [productErr, setProductErr] = useState("");

  const isAdmin = user?.role === "admin";

  const loadAdminData = useCallback(async () => {
    const [prodRes, ordRes] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/orders"),
    ]);
    if (prodRes.ok) {
      const pData = await prodRes.json();
      setProducts(pData.products ?? []);
    }
    if (ordRes.ok) {
      const oData = await ordRes.json();
      setOrders(oData.orders ?? []);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Login failed");
      return;
    }
    if (data.user?.role !== "admin") {
      setAuthError("This account does not have admin privileges.");
      return;
    }
    await refreshUser();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/me", { method: "POST" });
    await refreshUser();
  };

  const toggleSize = (s: string) => {
    setSizes((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductMsg("");
    setProductErr("");

    if (sizes.length === 0) {
      setProductErr("Select at least one size.");
      return;
    }

    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        priceBdt: Number(priceBdt),
        salePriceBdt: salePriceBdt ? Number(salePriceBdt) : null,
        sku,
        color,
        category,
        collection,
        image,
        description,
        sizes,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setProductErr(data.error || "Failed to add product");
      return;
    }

    setProductMsg(`Added "${data.product.title}" to catalog!`);
    setTitle("");
    setPriceBdt("");
    setSalePriceBdt("");
    setSku("");
    setDescription("");
    await loadAdminData();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadAdminData();
  };

  const handleOrderStatus = async (orderId: string, status: string) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    await loadAdminData();
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalBdt, 0);

  return (
    <>
      <Header />
      <main className={styles.container}>
        {!isAdmin ? (
          <div style={{ maxWidth: 420, margin: "24px auto" }}>
            <h1 className={styles.heading} style={{ marginBottom: 16 }}>
              CYOS Admin Login
            </h1>
            <form className={styles.card} onSubmit={handleLogin}>
              <div className={styles.field} style={{ marginBottom: 12 }}>
                <label className={styles.label}>Admin Phone</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="8801700563958"
                  className={styles.input}
                />
              </div>
              <div className={styles.field} style={{ marginBottom: 14 }}>
                <label className={styles.label}>Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className={styles.input}
                />
              </div>

              <button
                type="submit"
                className={styles.primaryBtn}
                style={{ width: "100%" }}
              >
                Login as Admin
              </button>

              {authError && <p className={styles.msgError}>{authError}</p>}

              <button
                type="button"
                style={{
                  marginTop: 12,
                  background: "none",
                  border: "none",
                  textDecoration: "underline",
                  fontSize: 12,
                  color: "#555",
                }}
                onClick={() => {
                  setPhone("8801700563958");
                  setPassword("admin1234");
                }}
              >
                Fill Demo Admin Credentials
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className={styles.topBar}>
              <div>
                <h1 className={styles.heading}>CYOS Admin Dashboard</h1>
                <p style={{ fontSize: 12.5, color: "#555" }}>
                  Signed in as {user.name} ({user.phone})
                </p>
              </div>
              <button
                type="button"
                className={styles.logoutBtn}
                onClick={handleLogout}
              >
                Log Out
              </button>
            </div>

            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <p className={styles.statLabel}>Total Products</p>
                <p className={styles.statValue}>{products.length}</p>
              </div>
              <div className={styles.statCard}>
                <p className={styles.statLabel}>Total Orders</p>
                <p className={styles.statValue}>{orders.length}</p>
              </div>
              <div className={styles.statCard}>
                <p className={styles.statLabel}>Total Order Value</p>
                <p className={styles.statValue}>
                  ৳ {totalRevenue.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Add New Product */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Add New Product</h2>
              <form onSubmit={handleCreateProduct}>
                <div className={styles.formGrid}>
                  <div className={styles.field}>
                    <label className={styles.label}>Product Title *</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Emerald Embroidered Kameez"
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>SKU *</label>
                    <input
                      type="text"
                      required
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="e.g. CYOS-KM-901"
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Price (BDT) *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={priceBdt}
                      onChange={(e) => setPriceBdt(e.target.value)}
                      placeholder="2450"
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Sale Price (Optional)</label>
                    <input
                      type="number"
                      min={1}
                      value={salePriceBdt}
                      onChange={(e) => setSalePriceBdt(e.target.value)}
                      placeholder="1999"
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Collection *</label>
                    <select
                      value={collection}
                      onChange={(e) =>
                        setCollection(
                          e.target.value as
                            | "new-arrival"
                            | "sale"
                            | "women"
                            | "men"
                            | "kids"
                        )
                      }
                      className={styles.select}
                    >
                      <option value="new-arrival">New Arrival</option>
                      <option value="sale">Sale</option>
                      <option value="women">Women</option>
                      <option value="men">Men</option>
                      <option value="kids">Kids</option>
                    </select>
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Category *</label>
                    <input
                      type="text"
                      required
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Women / Kameez"
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Color *</label>
                    <input
                      type="text"
                      required
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className={styles.input}
                    />
                  </div>

                  <div className={styles.field}>
                    <label className={styles.label}>Product Image *</label>
                    <select
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className={styles.select}
                    >
                      {IMAGE_PRESETS.map((p) => (
                        <option key={p.url} value={p.url}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className={styles.field} style={{ marginTop: 14 }}>
                  <label className={styles.label}>Available Sizes *</label>
                  <div className={styles.sizeRow}>
                    {ALL_SIZES.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`${styles.sizeBtn} ${
                          sizes.includes(s) ? styles.sizeBtnActive : ""
                        }`}
                        onClick={() => toggleSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.field} style={{ marginTop: 14 }}>
                  <label className={styles.label}>Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe fabric, embroidery, and fit..."
                    className={styles.textarea}
                  />
                </div>

                <div style={{ marginTop: 16 }}>
                  <button type="submit" className={styles.primaryBtn}>
                    Add Product to Store
                  </button>
                </div>

                {productMsg && <p className={styles.msgSuccess}>{productMsg}</p>}
                {productErr && <p className={styles.msgError}>{productErr}</p>}
              </form>
            </section>

            {/* Customer Orders */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Customer Orders</h2>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>District</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Payment</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td>
                          <strong>{ord.orderNumber}</strong>
                        </td>
                        <td>
                          {ord.customerName}
                          <br />
                          <span style={{ color: "#666", fontSize: 11 }}>
                            {ord.customerPhone}
                          </span>
                        </td>
                        <td>{ord.district}</td>
                        <td>
                          {ord.items
                            .map((i) => `${i.title} (${i.size}) × ${i.quantity}`)
                            .join(", ")}
                        </td>
                        <td>৳ {ord.totalBdt.toLocaleString()}</td>
                        <td>
                          {ord.paymentMethod} ({ord.paymentStatus})
                        </td>
                        <td>
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleOrderStatus(ord.id, e.target.value)
                            }
                            className={styles.select}
                          >
                            <option value="pending">pending</option>
                            <option value="confirmed">confirmed</option>
                            <option value="shipped">shipped</option>
                            <option value="delivered">delivered</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Products Table */}
            <section className={styles.card}>
              <h2 className={styles.cardTitle}>Catalog Products</h2>
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Title</th>
                      <th>SKU</th>
                      <th>Collection</th>
                      <th>Price</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <img
                            src={p.image}
                            alt={p.title}
                            className={styles.thumb}
                          />
                        </td>
                        <td>
                          <Link
                            href={`/product/${p.slug}`}
                            style={{ fontWeight: 600, textDecoration: "underline" }}
                          >
                            {p.title}
                          </Link>
                        </td>
                        <td>{p.sku}</td>
                        <td>{p.collection}</td>
                        <td>৳ {p.priceBdt.toLocaleString()}</td>
                        <td>
                          <button
                            type="button"
                            className={styles.deleteBtn}
                            onClick={() => handleDeleteProduct(p.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
