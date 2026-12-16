"use client";

import { useState } from "react";
import { History, Gift, ChevronRight, Pencil, LogOut } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import styles from "./dashboard.module.css";

export default function UserDashboardPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("8801760048857");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("Bangladesh");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [saved, setSaved] = useState(false);
  const [activePanel, setActivePanel] = useState<"history" | "vouchers" | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <>
      <Header />
      <main className={styles.container}>
        <div className={styles.profileHeader}>
          <div className={styles.profileLeft}>
            <div className={styles.avatar}>CU</div>
            <div>
              <h1 className={styles.userName}>{name || "CYOS User"}</h1>
              <p className={styles.userPhone}>01760048857</p>
            </div>
          </div>

          <div className={styles.profileActions}>
            <button type="button" className={styles.editBtn}>
              <Pencil size={13} />
              <span>Edit</span>
            </button>
            <button type="button" className={styles.logoutBtn}>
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
              setActivePanel((prev) => (prev === "history" ? null : "history"))
            }
          >
            <span className={styles.menuLeft}>
              <History size={17} />
              <span>Purchase History</span>
            </span>
            <ChevronRight size={16} />
          </button>

          {activePanel === "history" && (
            <div className={styles.drawerContent}>
              Order #CYOS-2026-1042 — Painted Ladies Shrug (M) · ৳ 1,050 · Delivered
            </div>
          )}

          <button
            type="button"
            className={styles.menuBtn}
            onClick={() =>
              setActivePanel((prev) => (prev === "vouchers" ? null : "vouchers"))
            }
          >
            <span className={styles.menuLeft}>
              <Gift size={17} />
              <span>Gift Vouchers</span>
            </span>
            <ChevronRight size={16} />
          </button>

          {activePanel === "vouchers" && (
            <div className={styles.drawerContent}>
              Active Voucher: <strong>CYOSWELCOME10</strong> — 10% off next order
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
            onClick={() => alert("Account deletion requires confirmation.")}
          >
            Delete account
          </button>
        </section>
      </main>
      <Footer />
    </>
  );
}
