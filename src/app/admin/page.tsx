"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  PlusCircle,
  FolderTree,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { CyosLogo } from "@/components/CyosLogo";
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

type AdminTab = "dashboard" | "orders" | "products" | "add-product" | "categories";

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

const COLLECTIONS = [
  { key: "new-arrival", label: "New Arrival" },
  { key: "sale", label: "Sale" },
  { key: "women", label: "Women" },
  { key: "men", label: "Men" },
  { key: "kids", label: "Kids" },
] as const;

export default function AdminDashboardPage() {
  const { user, refreshUser } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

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

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalBdt, 0);
  const uniqueCategories = Array.from(new Set(products.map((p) => p.category)));
  const filteredProducts =
    categoryFilter === "all"
      ? products
      : products.filter((p) => p.collection === categoryFilter);

  return (
    <div className={styles.adminShell}>
      {/* Minimal Admin Header (Only Logo + User Actions) */}
      <header className={styles.adminTopBar}>
        <div className={styles.topBarLeft}>
          {isAdmin && (
            <button
              type="button"
              className={styles.mobileMenuToggle}
              aria-label="Toggle admin menu"
              onClick={() => setSidebarOpen((o) => !o)}
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          )}
          <CyosLogo variant="dark" size="sm" />
        </div>

        <div className={styles.topBarRight}>
          <Link href="/" className={styles.visitSiteLink}>
            <span>View Store</span>
            <ExternalLink size={13} />
          </Link>
          {isAdmin && (
            <button
              type="button"
              className={styles.logoutBtn}
              onClick={handleLogout}
            >
              <LogOut size={13} />
              <span>Log Out</span>
            </button>
          )}
        </div>
      </header>

      {!isAdmin ? (
        <main className={styles.loginContainer}>
          <form className={styles.loginBox} onSubmit={handleLogin}>
            <h1 className={styles.loginTitle}>CYOS Admin Login</h1>

            <div className={styles.field} style={{ marginBottom: 14 }}>
              <label className={styles.label}>Admin Phone</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01700563958"
                className={styles.input}
              />
            </div>

            <div className={styles.field} style={{ marginBottom: 16 }}>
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
              style={{ width: "100%", justifyContent: "center" }}
            >
              Log In
            </button>

            {authError && <p className={styles.msgError}>{authError}</p>}

            <button
              type="button"
              style={{
                marginTop: 14,
                background: "none",
                border: "none",
                textDecoration: "underline",
                fontSize: 12,
                color: "#555",
              }}
              onClick={() => {
                setPhone("01700563958");
                setPassword("admin1234");
              }}
            >
              Fill Demo Admin Credentials
            </button>
          </form>
        </main>
      ) : (
        <div className={styles.workspace}>
          {/* WordPress-style Left Sidebar */}
          <aside
            className={`${styles.sidebar} ${
              sidebarOpen ? styles.sidebarOpen : ""
            }`}
            aria-label="Admin Navigation"
          >
            <div className={styles.sidebarSectionLabel}>Menu</div>

            <button
              type="button"
              className={`${styles.navBtn} ${
                activeTab === "dashboard" ? styles.navBtnActive : ""
              }`}
              onClick={() => selectTab("dashboard")}
            >
              <span className={styles.navBtnLeft}>
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </span>
            </button>

            <button
              type="button"
              className={`${styles.navBtn} ${
                activeTab === "orders" ? styles.navBtnActive : ""
              }`}
              onClick={() => selectTab("orders")}
            >
              <span className={styles.navBtnLeft}>
                <ShoppingCart size={16} />
                <span>Orders</span>
              </span>
              <span className={styles.navCount}>{orders.length}</span>
            </button>

            <div className={styles.sidebarSectionLabel}>Catalog</div>

            <button
              type="button"
              className={`${styles.navBtn} ${
                activeTab === "products" ? styles.navBtnActive : ""
              }`}
              onClick={() => {
                setCategoryFilter("all");
                selectTab("products");
              }}
            >
              <span className={styles.navBtnLeft}>
                <Package size={16} />
                <span>Products</span>
              </span>
              <span className={styles.navCount}>{products.length}</span>
            </button>

            <button
              type="button"
              className={`${styles.navBtn} ${
                activeTab === "add-product" ? styles.navBtnActive : ""
              }`}
              onClick={() => selectTab("add-product")}
            >
              <span className={styles.navBtnLeft}>
                <PlusCircle size={16} />
                <span>Add Product</span>
              </span>
            </button>

            <button
              type="button"
              className={`${styles.navBtn} ${
                activeTab === "categories" ? styles.navBtnActive : ""
              }`}
              onClick={() => selectTab("categories")}
            >
              <span className={styles.navBtnLeft}>
                <FolderTree size={16} />
                <span>Categories</span>
              </span>
              <span className={styles.navCount}>{COLLECTIONS.length}</span>
            </button>
          </aside>

          {/* Main Workspace */}
          <main className={styles.mainContent}>
            {activeTab === "dashboard" && (
              <>
                <div className={styles.pageHeader}>
                  <h1 className={styles.pageTitle}>Dashboard</h1>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => selectTab("add-product")}
                  >
                    <PlusCircle size={15} />
                    <span>Add New Product</span>
                  </button>
                </div>

                <div className={styles.statsGrid}>
                  <div className={styles.statCard}>
                    <p className={styles.statLabel}>Total Orders</p>
                    <p className={styles.statValue}>{orders.length}</p>
                  </div>
                  <div className={styles.statCard}>
                    <p className={styles.statLabel}>Total Products</p>
                    <p className={styles.statValue}>{products.length}</p>
                  </div>
                  <div className={styles.statCard}>
                    <p className={styles.statLabel}>Categories</p>
                    <p className={styles.statValue}>{uniqueCategories.length}</p>
                  </div>
                  <div className={styles.statCard}>
                    <p className={styles.statLabel}>Total Revenue</p>
                    <p className={styles.statValue}>
                      ৳ {totalRevenue.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>Recent Orders</h2>
                    <button
                      type="button"
                      className={styles.primaryBtn}
                      onClick={() => selectTab("orders")}
                    >
                      View All Orders
                    </button>
                  </div>
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Customer</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((ord) => (
                          <tr key={ord.id}>
                            <td>
                              <strong>{ord.orderNumber}</strong>
                            </td>
                            <td>
                              {ord.customerName} ({ord.district})
                            </td>
                            <td>৳ {ord.totalBdt.toLocaleString()}</td>
                            <td>
                              <span className={styles.statusBadge}>
                                {ord.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {activeTab === "orders" && (
              <>
                <div className={styles.pageHeader}>
                  <h1 className={styles.pageTitle}>Orders</h1>
                </div>

                <div className={styles.wpCard}>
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
                              <span style={{ color: "#646970", fontSize: 11.5 }}>
                                {ord.customerPhone}
                              </span>
                            </td>
                            <td>{ord.district}</td>
                            <td>
                              {ord.items
                                .map(
                                  (i) => `${i.title} (${i.size}) × ${i.quantity}`
                                )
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
                </div>
              </>
            )}

            {activeTab === "products" && (
              <>
                <div className={styles.pageHeader}>
                  <h1 className={styles.pageTitle}>Products</h1>
                  <button
                    type="button"
                    className={styles.primaryBtn}
                    onClick={() => selectTab("add-product")}
                  >
                    <PlusCircle size={15} />
                    <span>Add New</span>
                  </button>
                </div>

                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>
                      All Products ({filteredProducts.length})
                    </h2>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className={styles.select}
                    >
                      <option value="all">All Collections</option>
                      {COLLECTIONS.map((c) => (
                        <option key={c.key} value={c.key}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Image</th>
                          <th>Title</th>
                          <th>SKU</th>
                          <th>Category</th>
                          <th>Collection</th>
                          <th>Price</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.map((p) => (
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
                                style={{
                                  fontWeight: 600,
                                  textDecoration: "underline",
                                }}
                              >
                                {p.title}
                              </Link>
                            </td>
                            <td>{p.sku}</td>
                            <td>{p.category}</td>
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
                </div>
              </>
            )}

            {activeTab === "add-product" && (
              <>
                <div className={styles.pageHeader}>
                  <h1 className={styles.pageTitle}>Add New Product</h1>
                </div>

                <div className={styles.wpCard}>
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
                        <label className={styles.label}>
                          Sale Price (Optional)
                        </label>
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
                          {COLLECTIONS.map((c) => (
                            <option key={c.key} value={c.key}>
                              {c.label}
                            </option>
                          ))}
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
                        Publish Product
                      </button>
                    </div>

                    {productMsg && (
                      <p className={styles.msgSuccess}>{productMsg}</p>
                    )}
                    {productErr && (
                      <p className={styles.msgError}>{productErr}</p>
                    )}
                  </form>
                </div>
              </>
            )}

            {activeTab === "categories" && (
              <>
                <div className={styles.pageHeader}>
                  <h1 className={styles.pageTitle}>Categories &amp; Collections</h1>
                </div>

                <div className={styles.wpCard}>
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Collection</th>
                          <th>Slug</th>
                          <th>Products</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {COLLECTIONS.map((col) => {
                          const count = products.filter(
                            (p) => p.collection === col.key
                          ).length;
                          return (
                            <tr key={col.key}>
                              <td>
                                <strong>{col.label}</strong>
                              </td>
                              <td>/{col.key}</td>
                              <td>{count}</td>
                              <td>
                                <button
                                  type="button"
                                  className={styles.primaryBtn}
                                  onClick={() => {
                                    setCategoryFilter(col.key);
                                    selectTab("products");
                                  }}
                                >
                                  View Products
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
