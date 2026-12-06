"use client";

import { useEffect, useMemo, useState } from "react";

import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { ADMIN_EMAIL, firebaseConfigured, getFirebase } from "../../lib/firebase";
import { BUILT_IN_PRODUCT, normalise, slugify } from "../../lib/products";

/* Admin panel — /admin. Firebase Auth (email + password) gates entry,
   and only shamim.visuals.bd@gmail.com is allowed in (the Firestore
   rules enforce the same allowlist server-side). Without Firebase
   configured this page shows the setup notice instead of a login. */

const EMPTY_FORM = {
  name: "",
  slug: "",
  version: "",
  tagline: "",
  description: "",
  priceText: "ফ্রি",
  badge: "ফ্রি",
  priceBdt: 0,
  downloadUrl: "",
  imageUrl: "",
  logoUrl: "",
  meta: "",
  featuresText: "",
  order: 99,
  published: true,
};

function tsMillis(t) {
  try {
    if (!t) return 0;
    if (typeof t.toDate === "function") return t.toDate().getTime();
    if (typeof t.seconds === "number") return t.seconds * 1000;
    return 0;
  } catch {
    return 0;
  }
}

function formatDate(t) {
  const ms = tsMillis(t);
  if (!ms) return "—";
  const d = new Date(ms);
  return `${d.toLocaleDateString("bn-BD", { day: "numeric", month: "short", year: "numeric" })} ${d.toLocaleTimeString("bn-BD", { hour: "2-digit", minute: "2-digit" })}`;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      return true;
    } catch {
      return false;
    }
  }
}

function csvCell(v) {
  const s = String(v ?? "");
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export default function Admin() {
  const [status, setStatus] = useState("checking"); // checking | no-config | login | ready
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");
  const [loginError, setLoginError] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [tab, setTab] = useState("emails");
  const [emails, setEmails] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderSearch, setOrderSearch] = useState("");
  const [copiedOrdersAll, setCopiedOrdersAll] = useState("");
  const [dataLoading, setDataLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [copiedAll, setCopiedAll] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | product id
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);

  /* ---- auth gate ---- */
  useEffect(() => {
    if (!firebaseConfigured) {
      setStatus("no-config");
      return;
    }
    let unsub = null;
    getFirebase()
      .then(async (fb) => {
        if (!fb) {
          setStatus("no-config");
          return;
        }
        const { onAuthStateChanged, signOut } = await import("firebase/auth");
        unsub = onAuthStateChanged(fb.auth, async (user) => {
          if (user && user.email === ADMIN_EMAIL) {
            setUserEmail(user.email);
            setStatus("ready");
            loadData(fb.db);
          } else if (user) {
            await signOut(fb.auth);
            setLoginError(
              "এই অ্যাডমিন প্যানেলে শুধু অ্যাডমিন (shamim.visuals.bd@gmail.com) লগইন করতে পারবেন।"
            );
            setStatus("login");
          } else {
            setStatus("login");
          }
        });
      })
      .catch(() => setStatus("no-config"));
    return () => {
      if (unsub) unsub();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadData(db) {
    setDataLoading(true);
    setNotice("");
    try {
      const { collection, getDocs } = await import("firebase/firestore");
      const [es, ps, os] = await Promise.all([
        getDocs(collection(db, "emails")),
        getDocs(collection(db, "products")),
        getDocs(collection(db, "orders")),
      ]);
      setEmails(
        es.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt))
      );
      setProducts(
        ps.docs
          .map((d) => normalise(d))
          .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
      );
      setOrders(
        os.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => tsMillis(b.createdAt) - tsMillis(a.createdAt))
      );
    } catch {
      setNotice("ডেটা লোড করা যায়নি — Firestore Rules ঠিক আছে কি না দেখুন (FIREBASE-SETUP-BN.md)।");
    }
    setDataLoading(false);
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { signInWithEmailAndPassword, signOut } = await import("firebase/auth");
      const cred = await signInWithEmailAndPassword(fb.auth, loginEmail.trim(), loginPass);
      if (cred.user.email !== ADMIN_EMAIL) {
        await signOut(fb.auth);
        setLoginError("এই অ্যাডমিন প্যানেলে শুধু অ্যাডমিন লগইন করতে পারবেন।");
      }
    } catch {
      setLoginError("ইমেইল বা পাসওয়ার্ড ভুল, অথবা অ্যাকাউন্টটি এখনো তৈরি হয়নি।");
    }
  }

  async function handleSignOut() {
    const fb = await getFirebase();
    if (!fb) return;
    const { signOut } = await import("firebase/auth");
    await signOut(fb.auth);
  }

  /* ---- emails tab ---- */
  const filteredEmails = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return emails;
    return emails.filter(
      (e) =>
        (e.email || "").toLowerCase().includes(q) ||
        (e.productName || "").toLowerCase().includes(q) ||
        (e.productSlug || "").toLowerCase().includes(q)
    );
  }, [emails, search]);

  async function copyOne(email, id) {
    const ok = await copyText(email);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((v) => (v === id ? null : v)), 1500);
    }
  }

  /* Ready-to-send delivery message for a confirmed order: the buyer
     gets the download link in one paste (WhatsApp or email). The link
     comes from the ordered product, falling back to the built-in one. */
  async function copyDeliveryMessage(order) {
    const product = products.find((p) => p.slug === order.productSlug);
    const link =
      product?.downloadUrl ||
      (order.productSlug === BUILT_IN_PRODUCT.slug
        ? BUILT_IN_PRODUCT.downloadUrl
        : "");
    const msg =
      `আসসালামু আলাইকুম ${order.name || ""}, আপনার অর্ডার কনফার্ম হয়েছে।\n` +
      `${order.productName || "Creative Shelf"} ডাউনলোড লিংক: ${link}\n` +
      `ইনস্টল গাইড: https://creative-tools-shamim-ahmad.vercel.app/install-guide`;
    const ok = await copyText(msg);
    if (ok) {
      setCopiedId(`msg-${order.id}`);
      window.setTimeout(
        () => setCopiedId((v) => (v === `msg-${order.id}` ? null : v)),
        1500
      );
    }
  }

  async function copyAll() {
    const list = filteredEmails.map((e) => e.email).filter(Boolean);
    if (!list.length) return;
    const ok = await copyText(list.join(", "));
    if (ok) {
      setCopiedAll(
        `${list.length}টি ইমেইল কপি হয়েছে — Gmail-এ BCC-তে বসিয়ে সবাইকে একসাথে মেইল করতে পারবেন।`
      );
    }
  }

  function downloadCsv() {
    const rows = [["Email", "Product", "Date"]];
    filteredEmails.forEach((e) =>
      rows.push([e.email || "", e.productName || e.productSlug || "", formatDate(e.createdAt)])
    );
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "creative-tools-emails.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function deleteEmail(id) {
    if (!window.confirm("এই ইমেইলটি মুছে ফেলবেন?")) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "emails", id));
    setEmails((list) => list.filter((e) => e.id !== id));
  }

  /* ---- orders tab ---- */
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        (o.name || "").toLowerCase().includes(q) ||
        (o.phone || "").includes(q) ||
        (o.email || "").toLowerCase().includes(q) ||
        (o.trxId || "").toLowerCase().includes(q) ||
        (o.productName || "").toLowerCase().includes(q)
    );
  }, [orders, orderSearch]);

  async function copyAllOrders() {
    const list = filteredOrders.map((o) => o.email).filter(Boolean);
    if (!list.length) return;
    const ok = await copyText(list.join(", "));
    if (ok) {
      setCopiedOrdersAll(
        `${list.length}টি ক্রেতার ইমেইল কপি হয়েছে — Gmail-এ BCC-তে বসিয়ে সবাইকে একসাথে মেইল করতে পারবেন।`
      );
    }
  }

  function downloadOrdersCsv() {
    const rows = [["Name", "Phone", "Email", "TrxID", "Product", "Amount (BDT)", "Status", "Date"]];
    filteredOrders.forEach((o) =>
      rows.push([
        o.name || "",
        o.phone || "",
        o.email || "",
        o.trxId || "",
        o.productName || o.productSlug || "",
        o.amountBdt ?? "",
        o.status || "pending",
        formatDate(o.createdAt),
      ])
    );
    const csv = rows.map((r) => r.map(csvCell).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "creative-tools-orders.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function deleteOrder(id) {
    if (!window.confirm("এই অর্ডারটি মুছে ফেলবেন?")) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "orders", id));
    setOrders((list) => list.filter((o) => o.id !== id));
  }

  async function toggleOrderStatus(order) {
    const next = order.status === "confirmed" ? "pending" : "confirmed";
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { doc, updateDoc } = await import("firebase/firestore");
      await updateDoc(doc(fb.db, "orders", order.id), { status: next });
      setOrders((list) =>
        list.map((o) => (o.id === order.id ? { ...o, status: next } : o))
      );
    } catch {
      setNotice("স্ট্যাটাস বদলানো যায়নি — Firestore Rules দেখুন।");
    }
  }

  /* ---- products tab ---- */
  function startNew() {
    setEditing("new");
    setForm(EMPTY_FORM);
    setSlugTouched(false);
    setNotice("");
  }

  function startEdit(p) {
    setEditing(p.id);
    setForm({
      ...EMPTY_FORM,
      ...p,
      priceBdt: typeof p.priceBdt === "number" ? p.priceBdt : 0,
      featuresText: (p.features || []).join("\n"),
      order: typeof p.order === "number" ? p.order : 99,
      published: p.published !== false,
    });
    setSlugTouched(true);
    setNotice("");
  }

  function bnDigits(s) {
    return String(s ?? "").replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  }

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onNameChange(value) {
    setForm((f) => ({ ...f, name: value, slug: slugTouched ? f.slug : slugify(value) }));
  }

  async function saveProduct(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.slug.trim() || !form.downloadUrl.trim()) {
      setNotice("নাম, slug আর ডাউনলোড লিংক — তিনটিই দিতে হবে।");
      return;
    }
    setSaving(true);
    setNotice("");
    try {
      const fb = await getFirebase();
      if (!fb) throw new Error("no-firebase");
      const { collection, doc, addDoc, updateDoc, serverTimestamp } = await import("firebase/firestore");
      const priceBdt = Number(form.priceBdt) || 0;
      const data = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        version: form.version.trim(),
        versionLine: form.version.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        priceBdt,
        isPaid: priceBdt > 0,
        priceText: priceBdt > 0 ? `৳${bnDigits(priceBdt)}` : "ফ্রি",
        badge: priceBdt > 0 ? `৳${bnDigits(priceBdt)}` : "ফ্রি",
        downloadUrl: form.downloadUrl.trim(),
        imageUrl: form.imageUrl.trim(),
        logoUrl: form.logoUrl.trim(),
        meta: form.meta.trim(),
        features: form.featuresText.split("\n").map((s) => s.trim()).filter(Boolean),
        order: Number(form.order) || 99,
        published: !!form.published,
        updatedAt: serverTimestamp(),
      };
      if (editing === "new") {
        await addDoc(collection(fb.db, "products"), { ...data, createdAt: serverTimestamp() });
        setNotice("প্রোডাক্ট যোগ হয়েছে — স্টোরে এখনই দেখা যাবে।");
      } else {
        await updateDoc(doc(fb.db, "products", editing), data);
        setNotice("প্রোডাক্ট আপডেট হয়েছে।");
      }
      setEditing(null);
      await loadData(fb.db);
    } catch {
      setNotice("সেভ করা যায়নি — ইন্টারনেট বা Firestore Rules দেখুন।");
    }
    setSaving(false);
  }

  async function deleteProduct(id, name) {
    if (!window.confirm(`"${name}" প্রোডাক্টটি মুছে ফেলবেন? স্টোর থেকে সরে যাবে।`)) return;
    const fb = await getFirebase();
    if (!fb) return;
    const { doc, deleteDoc } = await import("firebase/firestore");
    await deleteDoc(doc(fb.db, "products", id));
    setProducts((list) => list.filter((p) => p.id !== id));
  }

  async function seedCreativeShelf() {
    const fb = await getFirebase();
    if (!fb) return;
    try {
      const { collection, doc, addDoc, updateDoc, getDocs, query, where, limit, serverTimestamp } =
        await import("firebase/firestore");
      /* If Creative Shelf already exists, update it in place (price
         ৳৪৯, paid) instead of creating a duplicate. */
      const snap = await getDocs(
        query(
          collection(fb.db, "products"),
          where("slug", "==", BUILT_IN_PRODUCT.slug),
          limit(1)
        )
      );
      if (snap.empty) {
        await addDoc(collection(fb.db, "products"), {
          ...BUILT_IN_PRODUCT,
          createdAt: serverTimestamp(),
        });
        setNotice("Creative Shelf যোগ হয়েছে।");
      } else {
        await updateDoc(doc(fb.db, "products", snap.docs[0].id), {
          ...BUILT_IN_PRODUCT,
          updatedAt: serverTimestamp(),
        });
        setNotice("Creative Shelf আগেই ছিল — দাম (৳৪৯) সহ আপডেট করা হয়েছে।");
      }
      await loadData(fb.db);
    } catch {
      setNotice("সেভ করা যায়নি — Firestore Rules দেখুন।");
    }
  }

  const latest = emails.length ? emails[0] : null;

  return (
    <>
      <SiteHeader />
      <main className="admin-page">
        <div className="wrap">
          {status === "checking" && <p className="section-sub">লোড হচ্ছে…</p>}

          {status === "no-config" && (
            <div className="admin-note panel">
              <h1>Firebase এখনো যুক্ত হয়নি</h1>
              <p>
                অ্যাডমিন প্যানেল চালু করতে Firebase প্রজেক্ট যুক্ত করতে হবে।
                এটা শুধু আপনাকেই করতে হবে — ধাপগুলো রেপোতে{" "}
                <code>FIREBASE-SETUP-BN.md</code> ফাইলে বাংলায় লেখা আছে।
              </p>
              <ol>
                <li>console.firebase.google.com-এ গিয়ে “Creative Tools” প্রজেক্ট বানান।</li>
                <li>Firestore Database চালু করুন (production mode)।</li>
                <li>Authentication-এ Email/Password চালু করে আপনার অ্যাকাউন্ট যোগ করুন।</li>
                <li>ওয়েব অ্যাপের কনফিগ Vercel-এ ৬টি Environment Variable হিসেবে বসান, তারপর Redeploy করুন।</li>
                <li>Firestore Rules-এ <code>firestore.rules</code> ফাইলের নিয়ম বসান।</li>
              </ol>
              <p>সব হয়ে গেলে এই পেজটি আবার খুলুন — লগইন ফর্ম দেখা যাবে।</p>
            </div>
          )}

          {status === "login" && (
            <div className="admin-login panel">
              <h1>অ্যাডমিন লগইন</h1>
              <p>শুধু স্টোরের অ্যাডমিন লগইন করতে পারবেন।</p>
              <form className="admin-login-form" onSubmit={handleLogin} noValidate>
                <label className="field">
                  <span>ইমেইল</span>
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="shamim.visuals.bd@gmail.com"
                    autoComplete="email"
                  />
                </label>
                <label className="field">
                  <span>পাসওয়ার্ড</span>
                  <input
                    type="password"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="আপনার Firebase পাসওয়ার্ড"
                    autoComplete="current-password"
                  />
                </label>
                {loginError && <p className="form-error">{loginError}</p>}
                <button className="btn" type="submit" style={{ marginTop: 16 }}>
                  লগইন
                </button>
              </form>
            </div>
          )}

          {status === "ready" && (
            <>
              <div className="admin-head">
                <div>
                  <p className="kicker">Admin</p>
                  <h1>অ্যাডমিন প্যানেল</h1>
                  <p className="section-sub" style={{ margin: 0 }}>
                    লগইন: {userEmail} · <a href="/">স্টোর দেখুন →</a>
                  </p>
                </div>
                <button className="btn btn-ghost" type="button" onClick={handleSignOut}>
                  সাইন আউট
                </button>
              </div>

              {/* STATS */}
              <div className="admin-stats">
                <div className="admin-stat">
                  <b>{emails.length}</b>
                  <span>মোট ইমেইল</span>
                </div>
                <div className="admin-stat">
                  <b>{products.length}</b>
                  <span>মোট প্রোডাক্ট</span>
                </div>
                <div className="admin-stat">
                  <b>{orders.length}</b>
                  <span>মোট অর্ডার</span>
                </div>
                <div className="admin-stat">
                  <b>{latest ? formatDate(latest.createdAt).split(" ").slice(0, 3).join(" ") : "—"}</b>
                  <span>সর্বশেষ ডাউনলোড</span>
                </div>
              </div>

              {/* TABS */}
              <div className="admin-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "emails"}
                  className={tab === "emails" ? "active" : ""}
                  onClick={() => setTab("emails")}
                >
                  ইমেইল ({emails.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "products"}
                  className={tab === "products" ? "active" : ""}
                  onClick={() => setTab("products")}
                >
                  প্রোডাক্ট ({products.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === "orders"}
                  className={tab === "orders" ? "active" : ""}
                  onClick={() => setTab("orders")}
                >
                  অর্ডার ({orders.length})
                </button>
              </div>

              {notice && <p className="admin-notice">{notice}</p>}
              {dataLoading && <p className="section-sub">ডেটা লোড হচ্ছে…</p>}

              {/* EMAILS TAB — Google-Sheets-style report */}
              {tab === "emails" && (
                <section>
                  <div className="admin-toolbar">
                    <input
                      className="admin-search"
                      type="search"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="ইমেইল বা প্রোডাক্ট দিয়ে খুঁজুন…"
                      aria-label="ইমেইল খুঁজুন"
                    />
                    <button className="btn" type="button" onClick={copyAll} disabled={!filteredEmails.length}>
                      সব কপি করো ({filteredEmails.length})
                    </button>
                    <button className="btn btn-ghost" type="button" onClick={downloadCsv} disabled={!filteredEmails.length}>
                      CSV ডাউনলোড
                    </button>
                  </div>
                  {copiedAll && <p className="admin-ok">{copiedAll}</p>}
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th style={{ width: 48 }}>#</th>
                          <th>ইমেইল</th>
                          <th>প্রোডাক্ট</th>
                          <th>তারিখ</th>
                          <th style={{ width: 120 }}>কপি / মুছুন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEmails.map((e, i) => (
                          <tr key={e.id}>
                            <td>{i + 1}</td>
                            <td className="admin-email">{e.email}</td>
                            <td>{e.productName || e.productSlug || "—"}</td>
                            <td>{formatDate(e.createdAt)}</td>
                            <td>
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => copyOne(e.email, e.id)}
                              >
                                {copiedId === e.id ? "✓ কপি হয়েছে" : "কপি"}
                              </button>{" "}
                              <button
                                className="copy-btn danger"
                                type="button"
                                onClick={() => deleteEmail(e.id)}
                                aria-label={`${e.email} মুছুন`}
                              >
                                মুছুন
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!filteredEmails.length && (
                          <tr>
                            <td colSpan={5} className="admin-empty">
                              {emails.length === 0
                                ? "এখনো কেউ ডাউনলোড করেনি — প্রথম ডাউনলোডের ইমেইল এখানে আসবে।"
                                : "খুঁজে কিছু পাওয়া যায়নি।"}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <p className="fineprint">
                    “সব কপি করো” চাপলে সব ইমেইল কমা দিয়ে একসাথে কপি হয় — Gmail-এ
                    BCC-তে বসিয়ে সবাইকে একসাথে মেইল করতে পারবেন।
                  </p>
                </section>
              )}

              {/* PRODUCTS TAB */}
              {tab === "products" && (
                <section>
                  <div className="admin-toolbar">
                    {!products.some((p) => p.slug === "creative-shelf") ? (
                      <button className="btn" type="button" onClick={seedCreativeShelf}>
                        Creative Shelf যোগ করো
                      </button>
                    ) : (
                      <button className="btn" type="button" onClick={seedCreativeShelf}>
                        Creative Shelf আপডেট করো (৳৪৯)
                      </button>
                    )}
                    <button className="btn btn-ghost" type="button" onClick={startNew}>
                      + নতুন প্রোডাক্ট
                    </button>
                  </div>

                  <div className="admin-products-list">
                    {products.map((p) => (
                      <div className="admin-product-row" key={p.id}>
                        <div>
                          <b>{p.name}</b>{" "}
                          <span className="product-version">
                            {p.version || ""} · /plugins/{p.slug}
                          </span>
                          <span className={p.published === false ? "badge-draft" : "badge-published"}>
                            {p.published === false ? "ড্রাফট" : "পাবলিশড"}
                          </span>
                          <p className="product-meta" style={{ margin: "4px 0 0" }}>
                            {p.tagline || p.description || ""}
                          </p>
                        </div>
                        <div className="admin-row-actions">
                          <a className="copy-btn" href={`/plugins/${p.slug}`} target="_blank" rel="noreferrer">
                            দেখুন
                          </a>{" "}
                          <button className="copy-btn" type="button" onClick={() => startEdit(p)}>
                            এডিট
                          </button>{" "}
                          <button
                            className="copy-btn danger"
                            type="button"
                            onClick={() => deleteProduct(p.id, p.name)}
                          >
                            মুছুন
                          </button>
                        </div>
                      </div>
                    ))}
                    {!products.length && (
                      <p className="admin-empty">
                        এখনো কোনো প্রোডাক্ট নেই — “Creative Shelf যোগ করো” চাপুন, বা নতুন
                        প্রোডাক্ট যোগ করুন।
                      </p>
                    )}
                  </div>

                  {editing && (
                    <form className="admin-form panel" onSubmit={saveProduct}>
                      <h3>{editing === "new" ? "নতুন প্রোডাক্ট" : "প্রোডাক্ট এডিট"}</h3>
                      <div className="admin-form-grid">
                        <label className="field">
                          <span>নাম *</span>
                          <input
                            value={form.name}
                            onChange={(e) => onNameChange(e.target.value)}
                            placeholder="যেমন: Creative Shelf"
                          />
                        </label>
                        <label className="field">
                          <span>slug * (লিংক: /plugins/এই-নাম)</span>
                          <input
                            value={form.slug}
                            onChange={(e) => {
                              setSlugTouched(true);
                              setField("slug", slugify(e.target.value));
                            }}
                            placeholder="creative-shelf"
                          />
                        </label>
                        <label className="field">
                          <span>ভার্সন</span>
                          <input
                            value={form.version}
                            onChange={(e) => setField("version", e.target.value)}
                            placeholder="v3.0.15"
                          />
                        </label>
                        <label className="field">
                          <span>দাম (টাকা — ০ মানে ফ্রি)</span>
                          <input
                            type="number"
                            min="0"
                            value={form.priceBdt ?? 0}
                            onChange={(e) => setField("priceBdt", e.target.value)}
                            placeholder="0"
                          />
                        </label>
                        <label className="field field-wide">
                          <span>ট্যাগলাইন (হেডলাইন)</span>
                          <input
                            value={form.tagline}
                            onChange={(e) => setField("tagline", e.target.value)}
                            placeholder="SFX, বি-রোল, অ্যাসেট আর নোট — সব এক শেলফে"
                          />
                        </label>
                        <label className="field field-wide">
                          <span>বিবরণ</span>
                          <textarea
                            rows={3}
                            value={form.description}
                            onChange={(e) => setField("description", e.target.value)}
                            placeholder="প্রোডাক্টটি কী করে, সংক্ষেপে লিখুন"
                          />
                        </label>
                        <label className="field field-wide">
                          <span>ডাউনলোড লিংক *</span>
                          <input
                            value={form.downloadUrl}
                            onChange={(e) => setField("downloadUrl", e.target.value)}
                            placeholder="https://github.com/…/releases/download/…/file.zip"
                          />
                        </label>
                        <label className="field">
                          <span>ছবির লিংক (কার্ড/হিরো)</span>
                          <input
                            value={form.imageUrl}
                            onChange={(e) => setField("imageUrl", e.target.value)}
                            placeholder="/images/hero-panel.jpg"
                          />
                        </label>
                        <label className="field">
                          <span>লোগোর লিংক</span>
                          <input
                            value={form.logoUrl}
                            onChange={(e) => setField("logoUrl", e.target.value)}
                            placeholder="/creative-shelf-logo.png"
                          />
                        </label>
                        <label className="field">
                          <span>নিচের লাইন (যেমন: Windows 10 / 11)</span>
                          <input
                            value={form.meta}
                            onChange={(e) => setField("meta", e.target.value)}
                            placeholder="Windows 10 / 11 · অ্যাকাউন্ট লাগে না"
                          />
                        </label>
                        <label className="field">
                          <span>সাজানোর নম্বর (কম = আগে)</span>
                          <input
                            type="number"
                            value={form.order}
                            onChange={(e) => setField("order", e.target.value)}
                          />
                        </label>
                        <label className="field field-wide">
                          <span>ফিচার (প্রতি লাইনে একটি)</span>
                          <textarea
                            rows={4}
                            value={form.featuresText}
                            onChange={(e) => setField("featuresText", e.target.value)}
                            placeholder={"SFX লাইব্রেরি\nV-Roll কালেকশন\nCreative Notes"}
                          />
                        </label>
                        <label className="field field-check">
                          <input
                            type="checkbox"
                            checked={form.published}
                            onChange={(e) => setField("published", e.target.checked)}
                          />
                          <span>পাবলিশড (টিক না দিলে স্টোরে দেখাবে না)</span>
                        </label>
                      </div>
                      <div className="admin-form-actions">
                        <button className="btn" type="submit" disabled={saving}>
                          {saving ? "সেভ হচ্ছে…" : editing === "new" ? "প্রোডাক্ট যোগ করুন" : "সেভ করুন"}
                        </button>
                        <button
                          className="btn btn-ghost"
                          type="button"
                          onClick={() => setEditing(null)}
                        >
                          বাতিল
                        </button>
                      </div>
                    </form>
                  )}
                </section>
              )}

              {/* ORDERS TAB — paid bKash orders */}
              {tab === "orders" && (
                <section>
                  <div className="admin-toolbar">
                    <input
                      className="admin-search"
                      type="search"
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="নাম, মোবাইল, ইমেইল বা TrxID দিয়ে খুঁজুন…"
                      aria-label="অর্ডার খুঁজুন"
                    />
                    <button className="btn" type="button" onClick={copyAllOrders} disabled={!filteredOrders.length}>
                      সব ইমেইল কপি করো ({filteredOrders.length})
                    </button>
                    <button className="btn btn-ghost" type="button" onClick={downloadOrdersCsv} disabled={!filteredOrders.length}>
                      CSV ডাউনলোড
                    </button>
                  </div>
                  {copiedOrdersAll && <p className="admin-ok">{copiedOrdersAll}</p>}
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th style={{ width: 48 }}>#</th>
                          <th>নাম</th>
                          <th>মোবাইল</th>
                          <th>ইমেইল</th>
                          <th>TrxID</th>
                          <th>প্রোডাক্ট</th>
                          <th>টাকা</th>
                          <th>তারিখ</th>
                          <th>স্ট্যাটাস</th>
                          <th style={{ width: 120 }}>কপি / মুছুন</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((o, i) => (
                          <tr key={o.id}>
                            <td>{i + 1}</td>
                            <td>{o.name || "—"}</td>
                            <td>
                              {/^01[3-9]\d{8}$/.test((o.phone || "").replace(/[\s-]/g, "")) ? (
                                <a
                                  href={`https://wa.me/88${(o.phone || "").replace(/[\s-]/g, "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="WhatsApp-এ মেসেজ পাঠান"
                                >
                                  {o.phone}
                                </a>
                              ) : (
                                o.phone || "—"
                              )}
                            </td>
                            <td className="admin-email">
                              {o.email ? (
                                <a href={`mailto:${o.email}`}>{o.email}</a>
                              ) : (
                                "—"
                              )}
                            </td>
                            <td>{o.trxId || "—"}</td>
                            <td>{o.productName || o.productSlug || "—"}</td>
                            <td>{typeof o.amountBdt === "number" ? `৳${o.amountBdt}` : "—"}</td>
                            <td>{formatDate(o.createdAt)}</td>
                            <td>
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => toggleOrderStatus(o)}
                                title="স্ট্যাটাস বদলাতে চাপ দিন"
                              >
                                {o.status === "confirmed" ? "✓ কনফার্মড" : "পেন্ডিং"}
                              </button>
                            </td>
                            <td>
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => copyOne(o.email, `order-${o.id}`)}
                              >
                                {copiedId === `order-${o.id}` ? "✓ কপি হয়েছে" : "কপি"}
                              </button>{" "}
                              <button
                                className="copy-btn"
                                type="button"
                                onClick={() => copyDeliveryMessage(o)}
                                title="ডাউনলোড লিংকসহ মেসেজ কপি করুন"
                              >
                                {copiedId === `msg-${o.id}` ? "✓ কপি হয়েছে" : "মেসেজ কপি"}
                              </button>{" "}
                              <button
                                className="copy-btn danger"
                                type="button"
                                onClick={() => deleteOrder(o.id)}
                                aria-label={`${o.name || o.email} অর্ডার মুছুন`}
                              >
                                মুছুন
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!filteredOrders.length && (
                          <tr>
                            <td colSpan={10} className="admin-empty">
                              {orders.length === 0
                                ? "এখনো কোনো অর্ডার আসেনি — প্রথম অর্ডার এখানে দেখা যাবে।"
                                : "খুঁজে কিছু পাওয়া যায়নি।"}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <p className="fineprint">
                    TrxID যাচাই করে ডাউনলোড লিংক পাঠানোর পর স্ট্যাটাস চেপে
                    “কনফার্মড” করে দিন — তাতে কোন অর্ডার শেষ হয়েছে, দেখা যাবে।
                    “মেসেজ কপি” চাপলে ডাউনলোড লিংকসহ তৈরি মেসেজ কপি হবে —
                    WhatsApp বা ইমেইলে বসিয়ে দিলেই হবে।
                  </p>
                </section>
              )}
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
