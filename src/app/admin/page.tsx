"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  PlusCircle,
  FolderTree,
  Trash2,
  RotateCcw,
  Pencil,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Upload,
  Eye,
  Image as ImageIcon,
} from "lucide-react";
import { CyosLogo } from "@/components/CyosLogo";
import { useStore } from "@/components/StoreContext";
import styles from "./admin.module.css";

interface AdminProduct {
  id: string;
  slug: string;
  title: string;
  description: string;
  priceBdt: number;
  salePriceBdt: number | null;
  sku: string;
  color: string;
  collection: string;
  category: string;
  image: string;
  variants?: { id: string; size: string }[];
}

interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  district: string;
  address: string;
  subtotalBdt: number;
  deliveryBdt: number;
  discountBdt: number;
  totalBdt: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
  items: {
    id: string;
    title: string;
    size: string;
    quantity: number;
    priceBdt: number;
  }[];
}

interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  parent?: { id: string; name: string } | null;
}

interface AdminBanner {
  id: string;
  prefix: string;
  headline: string;
  subHeadline: string;
  cta: string;
  link: string;
  image: string;
  active: boolean;
}

type AdminTab =
  | "dashboard"
  | "orders"
  | "products"
  | "add-product"
  | "categories"
  | "banners"
  | "trash";

const ALL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "FREE"];

const COLLECTIONS = [
  { key: "new-arrival", label: "New Arrival" },
  { key: "sale", label: "Sale" },
  { key: "women", label: "Women" },
  { key: "men", label: "Men" },
  { key: "kids", label: "Kids" },
] as const;

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function getStatusClass(status: string) {
  switch (status) {
    case "confirmed":
      return styles.statusConfirmed;
    case "shipped":
      return styles.statusShipped;
    case "delivered":
      return styles.statusDelivered;
    case "cancelled":
      return styles.statusCancelled;
    default:
      return styles.statusPending;
  }
}

export default function AdminDashboardPage() {
  const { user, refreshUser } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(
    null
  );

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [banners, setBanners] = useState<AdminBanner[]>([]);
  const [trashedProducts, setTrashedProducts] = useState<AdminProduct[]>([]);
  const [trashedCategories, setTrashedCategories] = useState<AdminCategory[]>(
    []
  );
  const [trashedOrders, setTrashedOrders] = useState<AdminOrder[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Hero Banner Form State
  const [bannerPrefix, setBannerPrefix] = useState("UP TO");
  const [bannerHeadline, setBannerHeadline] = useState("");
  const [bannerSubHeadline, setBannerSubHeadline] = useState("");
  const [bannerCta, setBannerCta] = useState("Grab Yours Now");
  const [bannerLink, setBannerLink] = useState("/sale");
  const [bannerImage, setBannerImage] = useState("");
  const [bannerFileName, setBannerFileName] = useState("");
  const [bannerMsg, setBannerMsg] = useState("");
  const [bannerErr, setBannerErr] = useState("");

  // New Category Form State
  const [newCatName, setNewCatName] = useState("");
  const [newCatParentId, setNewCatParentId] = useState("");
  const [catMsg, setCatMsg] = useState("");
  const [catErr, setCatErr] = useState("");

  // Add Product Form State
  const [title, setTitle] = useState("");
  const [priceBdt, setPriceBdt] = useState("");
  const [salePriceBdt, setSalePriceBdt] = useState("");
  const [sku, setSku] = useState("");
  const [color, setColor] = useState("Multi");
  const [category, setCategory] = useState("");
  const [collection, setCollection] = useState<
    "new-arrival" | "sale" | "women" | "men" | "kids"
  >("new-arrival");
  const [image, setImage] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [description, setDescription] = useState("");
  const [sizes, setSizes] = useState<string[]>(["S", "M", "L", "XL"]);
  const [productMsg, setProductMsg] = useState("");
  const [productErr, setProductErr] = useState("");

  // Edit Product Form State
  const [editTitle, setEditTitle] = useState("");
  const [editPriceBdt, setEditPriceBdt] = useState("");
  const [editSalePriceBdt, setEditSalePriceBdt] = useState("");
  const [editSku, setEditSku] = useState("");
  const [editColor, setEditColor] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editCollection, setEditCollection] = useState<
    "new-arrival" | "sale" | "women" | "men" | "kids"
  >("new-arrival");
  const [editImage, setEditImage] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editSizes, setEditSizes] = useState<string[]>([]);
  const [editErr, setEditErr] = useState("");

  const isAdmin = user?.role === "admin";

  const loadAdminData = useCallback(async () => {
    const [prodRes, ordRes, catRes, trashRes, bannerRes] = await Promise.all([
      fetch("/api/admin/products"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/categories"),
      fetch("/api/admin/trash"),
      fetch("/api/admin/banners"),
    ]);
    if (prodRes.ok) {
      const pData = await prodRes.json();
      setProducts(pData.products ?? []);
    }
    if (ordRes.ok) {
      const oData = await ordRes.json();
      setOrders(oData.orders ?? []);
    }
    if (catRes.ok) {
      const cData = await catRes.json();
      const loadedCats: AdminCategory[] = cData.categories ?? [];
      setCategories(loadedCats);
      if (loadedCats.length > 0) {
        setCategory((prev) =>
          prev && loadedCats.some((c) => c.name === prev)
            ? prev
            : loadedCats[0].name
        );
      }
    }
    if (trashRes.ok) {
      const tData = await trashRes.json();
      setTrashedProducts(tData.products ?? []);
      setTrashedCategories(tData.categories ?? []);
      setTrashedOrders(tData.orders ?? []);
    }
    if (bannerRes.ok) {
      const bData = await bannerRes.json();
      setBanners(bData.banners ?? []);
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

  const toggleEditSize = (s: string) => {
    setEditSizes((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProductErr("");
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setImage(dataUrl);
      setUploadedFileName(file.name);
    } catch {
      setProductErr("Could not read selected image file.");
    }
  };

  const handleEditImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditErr("");
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setEditImage(dataUrl);
    } catch {
      setEditErr("Could not read selected image file.");
    }
  };

  const openEditModal = (p: AdminProduct) => {
    setEditingProduct(p);
    setEditTitle(p.title);
    setEditPriceBdt(String(p.priceBdt));
    setEditSalePriceBdt(p.salePriceBdt ? String(p.salePriceBdt) : "");
    setEditSku(p.sku);
    setEditColor(p.color);
    setEditCategory(p.category);
    setEditCollection(
      p.collection as "new-arrival" | "sale" | "women" | "men" | "kids"
    );
    setEditImage(p.image);
    setEditDescription(p.description || "");
    setEditSizes(
      p.variants && p.variants.length > 0
        ? p.variants.map((v) => v.size)
        : ["S", "M", "L", "XL"]
    );
    setEditErr("");
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setEditErr("");

    if (editSizes.length === 0) {
      setEditErr("Select at least one size.");
      return;
    }

    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingProduct.id,
        title: editTitle,
        priceBdt: Number(editPriceBdt),
        salePriceBdt: editSalePriceBdt ? Number(editSalePriceBdt) : null,
        sku: editSku,
        color: editColor,
        category: editCategory,
        collection: editCollection,
        image: editImage,
        description: editDescription,
        sizes: editSizes,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setEditErr(data.error || "Failed to update product");
      return;
    }

    setEditingProduct(null);
    await loadAdminData();
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setProductMsg("");
    setProductErr("");

    if (!image) {
      setProductErr("Please upload a product image.");
      return;
    }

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
    setImage("");
    setUploadedFileName("");
    await loadAdminData();
  };

  const handleTrashProduct = async (id: string) => {
    await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadAdminData();
  };

  const handleTrashOrder = async (id: string) => {
    await fetch(`/api/admin/orders?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (selectedOrder?.id === id) setSelectedOrder(null);
    await loadAdminData();
  };

  const handleTrashCategory = async (id: string) => {
    await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadAdminData();
  };

  const handleTrashAction = async (
    type: "product" | "category" | "order",
    id: string,
    action: "restore" | "permanent"
  ) => {
    if (
      action === "permanent" &&
      !confirm("Permanently remove this item? This cannot be undone.")
    ) {
      return;
    }
    await fetch("/api/admin/trash", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id, action }),
    });
    await loadAdminData();
  };

  const handleOrderStatus = async (orderId: string, status: string) => {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    setSelectedOrder((prev) =>
      prev && prev.id === orderId ? { ...prev, status } : prev
    );
    await loadAdminData();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatMsg("");
    setCatErr("");
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCatName,
        parentId: newCatParentId || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setCatErr(data.error || "Failed to add category");
      return;
    }
    setCatMsg(`Category "${data.category.name}" created!`);
    setNewCatName("");
    setNewCatParentId("");
    await loadAdminData();
  };

  const handleBannerImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerErr("");
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setBannerImage(dataUrl);
      setBannerFileName(file.name);
    } catch {
      setBannerErr("Could not read selected banner image.");
    }
  };

  const handleCreateBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setBannerMsg("");
    setBannerErr("");
    if (!bannerImage) {
      setBannerErr("Please upload a hero banner image.");
      return;
    }
    const res = await fetch("/api/admin/banners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prefix: bannerPrefix,
        headline: bannerHeadline,
        subHeadline: bannerSubHeadline,
        cta: bannerCta,
        link: bannerLink,
        image: bannerImage,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setBannerErr(data.error || "Failed to add hero banner");
      return;
    }
    setBannerMsg("Hero banner published to storefront!");
    setBannerHeadline("");
    setBannerSubHeadline("");
    setBannerImage("");
    setBannerFileName("");
    await loadAdminData();
  };

  const handleToggleBanner = async (id: string, active: boolean) => {
    await fetch("/api/admin/banners", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, active: !active }),
    });
    await loadAdminData();
  };

  const handleDeleteBanner = async (id: string) => {
    if (!confirm("Delete this hero banner?")) return;
    await fetch(`/api/admin/banners?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadAdminData();
  };

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  const parentCategories = categories.filter((c) => !c.parentId);
  const orderedCategories: AdminCategory[] = [];
  for (const parent of parentCategories) {
    orderedCategories.push(parent);
    const subs = categories.filter((c) => c.parentId === parent.id);
    orderedCategories.push(...subs);
  }
  const orphans = categories.filter(
    (c) => c.parentId && !parentCategories.some((p) => p.id === c.parentId)
  );
  orderedCategories.push(...orphans);

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalBdt, 0);
  const totalTrashCount =
    trashedProducts.length + trashedCategories.length + trashedOrders.length;
  const filteredProducts =
    categoryFilter === "all"
      ? products
      : products.filter((p) => p.collection === categoryFilter);

  return (
    <div className={styles.adminShell}>
      {/* Minimal Admin Header */}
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
              <span className={styles.navCount}>{categories.length}</span>
            </button>

            <button
              type="button"
              className={`${styles.navBtn} ${
                activeTab === "banners" ? styles.navBtnActive : ""
              }`}
              onClick={() => selectTab("banners")}
            >
              <span className={styles.navBtnLeft}>
                <ImageIcon size={16} />
                <span>Hero Banners</span>
              </span>
              <span className={styles.navCount}>{banners.length}</span>
            </button>

            <div className={styles.sidebarSectionLabel}>System</div>

            <button
              type="button"
              className={`${styles.navBtn} ${
                activeTab === "trash" ? styles.navBtnActive : ""
              }`}
              onClick={() => selectTab("trash")}
            >
              <span className={styles.navBtnLeft}>
                <Trash2 size={16} />
                <span>Trash</span>
              </span>
              <span className={styles.navCount}>{totalTrashCount}</span>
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
                    <p className={styles.statValue}>{categories.length}</p>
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
                          <th>Action</th>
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
                              <span
                                className={`${styles.statusBadge} ${getStatusClass(
                                  ord.status
                                )}`}
                              >
                                {ord.status}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={styles.viewBtn}
                                onClick={() => setSelectedOrder(ord)}
                              >
                                <Eye size={13} />
                                <span>View</span>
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
                          <th>Actions</th>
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
                                className={`${styles.statusSelect} ${getStatusClass(
                                  ord.status
                                )}`}
                              >
                                <option value="pending">pending</option>
                                <option value="confirmed">confirmed</option>
                                <option value="shipped">shipped</option>
                                <option value="delivered">delivered</option>
                                <option value="cancelled">cancelled</option>
                              </select>
                            </td>
                            <td>
                              <div className={styles.actionGroup}>
                                <button
                                  type="button"
                                  className={styles.viewBtn}
                                  onClick={() => setSelectedOrder(ord)}
                                >
                                  <Eye size={13} />
                                  <span>View</span>
                                </button>
                                <button
                                  type="button"
                                  className={styles.deleteBtn}
                                  onClick={() => handleTrashOrder(ord.id)}
                                >
                                  Trash
                                </button>
                              </div>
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
                          <th>Actions</th>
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
                              <div className={styles.actionGroup}>
                                <button
                                  type="button"
                                  className={styles.viewBtn}
                                  onClick={() => openEditModal(p)}
                                >
                                  <Pencil size={12} />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  className={styles.deleteBtn}
                                  onClick={() => handleTrashProduct(p.id)}
                                >
                                  Trash
                                </button>
                              </div>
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
                        <label className={styles.label}>
                          Product Category *
                        </label>
                        <select
                          required
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className={styles.select}
                        >
                          {orderedCategories.map((cat) => (
                            <option key={cat.id} value={cat.name}>
                              {cat.parentId ? `— ${cat.name}` : cat.name}
                            </option>
                          ))}
                        </select>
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
                    </div>

                    {/* Direct Image Upload Only */}
                    <div className={styles.field} style={{ marginTop: 14 }}>
                      <label className={styles.label}>
                        Product Image Upload *
                      </label>
                      <div className={styles.uploadRow}>
                        <label className={styles.uploadLabel}>
                          <Upload size={16} />
                          <span>
                            {uploadedFileName
                              ? `Uploaded: ${uploadedFileName}`
                              : "Upload Product Photo (JPG/PNG/WebP)"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            style={{ display: "none" }}
                          />
                        </label>
                        {image && (
                          <img
                            src={image}
                            alt="Product preview"
                            className={styles.uploadPreview}
                          />
                        )}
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
                  <h1 className={styles.pageTitle}>
                    Product Categories (Parent &amp; Sub-Categories)
                  </h1>
                </div>

                {/* Add Category Form */}
                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>Add New Category</h2>
                  </div>
                  <form
                    onSubmit={handleCreateCategory}
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 12,
                      alignItems: "flex-end",
                    }}
                  >
                    <div
                      className={styles.field}
                      style={{ flex: 1, minWidth: 200 }}
                    >
                      <label className={styles.label}>Category Name *</label>
                      <input
                        type="text"
                        required
                        value={newCatName}
                        onChange={(e) => setNewCatName(e.target.value)}
                        placeholder="e.g. Saree or Winter Wear"
                        className={styles.input}
                      />
                    </div>

                    <div
                      className={styles.field}
                      style={{ flex: 1, minWidth: 200 }}
                    >
                      <label className={styles.label}>Parent Category</label>
                      <select
                        value={newCatParentId}
                        onChange={(e) => setNewCatParentId(e.target.value)}
                        className={styles.select}
                      >
                        <option value="">
                          None (Top-Level Parent Category)
                        </option>
                        {parentCategories.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button type="submit" className={styles.primaryBtn}>
                      <PlusCircle size={15} />
                      <span>Add Category</span>
                    </button>
                  </form>
                  {catMsg && <p className={styles.msgSuccess}>{catMsg}</p>}
                  {catErr && <p className={styles.msgError}>{catErr}</p>}
                </div>

                {/* Categories Hierarchy List */}
                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>
                      All Categories ({orderedCategories.length})
                    </h2>
                  </div>
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Category</th>
                          <th>Type</th>
                          <th>Slug</th>
                          <th>Products</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderedCategories.map((cat) => {
                          const count = products.filter(
                            (p) =>
                              p.category.toLowerCase() ===
                              cat.name.toLowerCase()
                          ).length;
                          return (
                            <tr key={cat.id}>
                              <td>
                                {cat.parentId ? (
                                  <span style={{ paddingLeft: 18 }}>
                                    — {cat.name}
                                  </span>
                                ) : (
                                  <strong>{cat.name}</strong>
                                )}
                              </td>
                              <td>
                                <span className={styles.statusBadge}>
                                  {cat.parentId ? "Sub-Category" : "Parent"}
                                </span>
                              </td>
                              <td>{cat.slug}</td>
                              <td>{count}</td>
                              <td>
                                <button
                                  type="button"
                                  className={styles.deleteBtn}
                                  onClick={() => handleTrashCategory(cat.id)}
                                >
                                  Trash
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

            {activeTab === "banners" && (
              <>
                <div className={styles.pageHeader}>
                  <h1 className={styles.pageTitle}>Storefront Hero Banners</h1>
                </div>

                {/* Add Hero Banner Form */}
                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>Add New Hero Banner</h2>
                  </div>
                  <form onSubmit={handleCreateBanner}>
                    <div className={styles.formGrid}>
                      <div className={styles.field}>
                        <label className={styles.label}>Prefix *</label>
                        <input
                          type="text"
                          required
                          value={bannerPrefix}
                          onChange={(e) => setBannerPrefix(e.target.value)}
                          placeholder="UP TO"
                          className={styles.input}
                        />
                      </div>

                      <div className={styles.field}>
                        <label className={styles.label}>Headline *</label>
                        <input
                          type="text"
                          required
                          value={bannerHeadline}
                          onChange={(e) => setBannerHeadline(e.target.value)}
                          placeholder="e.g. 40% or EID"
                          className={styles.input}
                        />
                      </div>

                      <div className={styles.field}>
                        <label className={styles.label}>Sub-Headline *</label>
                        <input
                          type="text"
                          required
                          value={bannerSubHeadline}
                          onChange={(e) => setBannerSubHeadline(e.target.value)}
                          placeholder="e.g. DISCOUNT or COLLECTION"
                          className={styles.input}
                        />
                      </div>

                      <div className={styles.field}>
                        <label className={styles.label}>CTA Text *</label>
                        <input
                          type="text"
                          required
                          value={bannerCta}
                          onChange={(e) => setBannerCta(e.target.value)}
                          placeholder="Grab Yours Now"
                          className={styles.input}
                        />
                      </div>

                      <div className={styles.field}>
                        <label className={styles.label}>Target Link *</label>
                        <select
                          value={bannerLink}
                          onChange={(e) => setBannerLink(e.target.value)}
                          className={styles.select}
                        >
                          <option value="/sale">Sale (/sale)</option>
                          <option value="/new-arrival">New Arrival (/new-arrival)</option>
                          <option value="/women">Women (/women)</option>
                          <option value="/men">Men (/men)</option>
                          <option value="/kids">Kids (/kids)</option>
                        </select>
                      </div>
                    </div>

                    <div className={styles.field} style={{ marginTop: 14 }}>
                      <label className={styles.label}>Banner Image Upload *</label>
                      <div className={styles.uploadRow}>
                        <label className={styles.uploadLabel}>
                          <Upload size={16} />
                          <span>
                            {bannerFileName
                              ? `Uploaded: ${bannerFileName}`
                              : "Upload Banner Photo (JPG/PNG/WebP)"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleBannerImageUpload}
                            style={{ display: "none" }}
                          />
                        </label>
                        {bannerImage && (
                          <img
                            src={bannerImage}
                            alt="Banner preview"
                            className={styles.uploadPreview}
                            style={{ width: 120, height: 68 }}
                          />
                        )}
                      </div>
                    </div>

                    <div style={{ marginTop: 16 }}>
                      <button type="submit" className={styles.primaryBtn}>
                        Publish Hero Banner
                      </button>
                    </div>

                    {bannerMsg && <p className={styles.msgSuccess}>{bannerMsg}</p>}
                    {bannerErr && <p className={styles.msgError}>{bannerErr}</p>}
                  </form>
                </div>

                {/* Existing Banners Table */}
                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>
                      All Hero Banners ({banners.length})
                    </h2>
                  </div>
                  <div className={styles.tableWrap}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Image</th>
                          <th>Text</th>
                          <th>CTA &amp; Link</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {banners.map((b) => (
                          <tr key={b.id}>
                            <td>
                              <img
                                src={b.image}
                                alt={b.headline}
                                className={styles.thumb}
                                style={{ width: 84, height: 48 }}
                              />
                            </td>
                            <td>
                              <span style={{ fontSize: 11, color: "#646970" }}>
                                {b.prefix}
                              </span>
                              <br />
                              <strong>
                                {b.headline} {b.subHeadline}
                              </strong>
                            </td>
                            <td>
                              {b.cta}
                              <br />
                              <span style={{ fontSize: 11.5, color: "#646970" }}>
                                {b.link}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={`${styles.statusBadge} ${
                                  b.active
                                    ? styles.statusDelivered
                                    : styles.statusCancelled
                                }`}
                                onClick={() => handleToggleBanner(b.id, b.active)}
                                style={{ cursor: "pointer" }}
                              >
                                {b.active ? "Active" : "Hidden"}
                              </button>
                            </td>
                            <td>
                              <button
                                type="button"
                                className={styles.deleteBtn}
                                onClick={() => handleDeleteBanner(b.id)}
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

            {activeTab === "trash" && (
              <>
                <div className={styles.pageHeader}>
                  <h1 className={styles.pageTitle}>
                    Trash ({totalTrashCount})
                  </h1>
                </div>

                {/* Trashed Products */}
                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>
                      Trashed Products ({trashedProducts.length})
                    </h2>
                  </div>
                  {trashedProducts.length === 0 ? (
                    <p style={{ fontSize: 13, color: "#646970" }}>
                      No trashed products.
                    </p>
                  ) : (
                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Title</th>
                            <th>SKU</th>
                            <th>Price</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trashedProducts.map((p) => (
                            <tr key={p.id}>
                              <td>{p.title}</td>
                              <td>{p.sku}</td>
                              <td>৳ {p.priceBdt.toLocaleString()}</td>
                              <td>
                                <div className={styles.actionGroup}>
                                  <button
                                    type="button"
                                    className={styles.restoreBtn}
                                    onClick={() =>
                                      handleTrashAction("product", p.id, "restore")
                                    }
                                  >
                                    <RotateCcw size={12} />
                                    <span>Recover</span>
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.deleteBtn}
                                    onClick={() =>
                                      handleTrashAction(
                                        "product",
                                        p.id,
                                        "permanent"
                                      )
                                    }
                                  >
                                    Delete Permanently
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Trashed Categories */}
                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>
                      Trashed Categories ({trashedCategories.length})
                    </h2>
                  </div>
                  {trashedCategories.length === 0 ? (
                    <p style={{ fontSize: 13, color: "#646970" }}>
                      No trashed categories.
                    </p>
                  ) : (
                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Slug</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trashedCategories.map((c) => (
                            <tr key={c.id}>
                              <td>{c.name}</td>
                              <td>{c.slug}</td>
                              <td>
                                <div className={styles.actionGroup}>
                                  <button
                                    type="button"
                                    className={styles.restoreBtn}
                                    onClick={() =>
                                      handleTrashAction(
                                        "category",
                                        c.id,
                                        "restore"
                                      )
                                    }
                                  >
                                    <RotateCcw size={12} />
                                    <span>Recover</span>
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.deleteBtn}
                                    onClick={() =>
                                      handleTrashAction(
                                        "category",
                                        c.id,
                                        "permanent"
                                      )
                                    }
                                  >
                                    Delete Permanently
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Trashed Orders */}
                <div className={styles.wpCard}>
                  <div className={styles.wpCardHeader}>
                    <h2 className={styles.wpCardTitle}>
                      Trashed Orders ({trashedOrders.length})
                    </h2>
                  </div>
                  {trashedOrders.length === 0 ? (
                    <p style={{ fontSize: 13, color: "#646970" }}>
                      No trashed orders.
                    </p>
                  ) : (
                    <div className={styles.tableWrap}>
                      <table className={styles.table}>
                        <thead>
                          <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>Total</th>
                            <th>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {trashedOrders.map((o) => (
                            <tr key={o.id}>
                              <td>{o.orderNumber}</td>
                              <td>
                                {o.customerName} ({o.customerPhone})
                              </td>
                              <td>৳ {o.totalBdt.toLocaleString()}</td>
                              <td>
                                <div className={styles.actionGroup}>
                                  <button
                                    type="button"
                                    className={styles.restoreBtn}
                                    onClick={() =>
                                      handleTrashAction("order", o.id, "restore")
                                    }
                                  >
                                    <RotateCcw size={12} />
                                    <span>Recover</span>
                                  </button>
                                  <button
                                    type="button"
                                    className={styles.deleteBtn}
                                    onClick={() =>
                                      handleTrashAction(
                                        "order",
                                        o.id,
                                        "permanent"
                                      )
                                    }
                                  >
                                    Delete Permanently
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </main>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setEditingProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Edit Product"
        >
          <div
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>
                Edit Product: {editingProduct.title}
              </h2>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setEditingProduct(null)}
                aria-label="Close edit product"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateProduct}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label className={styles.label}>Product Title *</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>SKU *</label>
                  <input
                    type="text"
                    required
                    value={editSku}
                    onChange={(e) => setEditSku(e.target.value)}
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Price (BDT) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editPriceBdt}
                    onChange={(e) => setEditPriceBdt(e.target.value)}
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Sale Price (Optional)</label>
                  <input
                    type="number"
                    min={1}
                    value={editSalePriceBdt}
                    onChange={(e) => setEditSalePriceBdt(e.target.value)}
                    className={styles.input}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Collection *</label>
                  <select
                    value={editCollection}
                    onChange={(e) =>
                      setEditCollection(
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
                  <label className={styles.label}>Product Category *</label>
                  <select
                    required
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className={styles.select}
                  >
                    {orderedCategories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.parentId ? `— ${cat.name}` : cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Color *</label>
                  <input
                    type="text"
                    required
                    value={editColor}
                    onChange={(e) => setEditColor(e.target.value)}
                    className={styles.input}
                  />
                </div>
              </div>

              <div className={styles.field} style={{ marginTop: 14 }}>
                <label className={styles.label}>Replace Product Image</label>
                <div className={styles.uploadRow}>
                  <label className={styles.uploadLabel}>
                    <Upload size={16} />
                    <span>Upload New Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditImageUpload}
                      style={{ display: "none" }}
                    />
                  </label>
                  {editImage && (
                    <img
                      src={editImage}
                      alt="Edit preview"
                      className={styles.uploadPreview}
                    />
                  )}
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
                        editSizes.includes(s) ? styles.sizeBtnActive : ""
                      }`}
                      onClick={() => toggleEditSize(s)}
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
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className={styles.textarea}
                />
              </div>

              {editErr && <p className={styles.msgError}>{editErr}</p>}

              <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
                <button type="submit" className={styles.primaryBtn}>
                  Save Changes
                </button>
                <button
                  type="button"
                  className={styles.deleteBtn}
                  onClick={() => setEditingProduct(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Order View Modal */}
      {selectedOrder && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSelectedOrder(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Order Details"
        >
          <div
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 800 }}>
                  Order {selectedOrder.orderNumber}
                </h2>
                <p style={{ fontSize: 12, color: "#646970", marginTop: 2 }}>
                  Placed:{" "}
                  {selectedOrder.createdAt
                    ? new Date(selectedOrder.createdAt).toLocaleString()
                    : "Recent"}
                </p>
              </div>
              <button
                type="button"
                className={styles.modalCloseBtn}
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className={styles.modalGrid}>
              <div>
                <p style={{ fontWeight: 700, marginBottom: 4 }}>Customer Info</p>
                <p>{selectedOrder.customerName}</p>
                <p>{selectedOrder.customerPhone}</p>
                <p>
                  {selectedOrder.address}, {selectedOrder.district}
                </p>
              </div>

              <div>
                <p style={{ fontWeight: 700, marginBottom: 4 }}>
                  Payment &amp; Status
                </p>
                <p>
                  Method: <strong>{selectedOrder.paymentMethod}</strong> (
                  {selectedOrder.paymentStatus})
                </p>
                <div style={{ marginTop: 8 }}>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) =>
                      handleOrderStatus(selectedOrder.id, e.target.value)
                    }
                    className={`${styles.statusSelect} ${getStatusClass(
                      selectedOrder.status
                    )}`}
                  >
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Size</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedOrder.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.title}</td>
                      <td>{item.size}</td>
                      <td>{item.quantity}</td>
                      <td>৳ {item.priceBdt.toLocaleString()}</td>
                      <td>
                        ৳ {(item.priceBdt * item.quantity).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className={styles.modalTotals}>
              <span>
                Subtotal: ৳ {selectedOrder.subtotalBdt.toLocaleString()}
              </span>
              <span>
                Delivery: ৳ {selectedOrder.deliveryBdt.toLocaleString()}
              </span>
              {selectedOrder.discountBdt > 0 && (
                <span>
                  Discount: - ৳ {selectedOrder.discountBdt.toLocaleString()}
                </span>
              )}
              <strong style={{ fontSize: 16 }}>
                Grand Total: ৳ {selectedOrder.totalBdt.toLocaleString()}
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
