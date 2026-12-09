/* License keys for Creative Shelf (v3.0.28+).
   Key format: CS-XXXX-XXXX-XXXX — 12 characters drawn from an
   unambiguous alphabet (no 0/O/1/I, so a key read off a phone
   screen cannot be mistyped). crypto.getRandomValues supplies the
   randomness; the alphabet has 32 characters and 256 is divisible
   by 32, so `byte % 32` has no modulo bias.
   The Firestore doc id IS the key, so a license is found by exact
   key only and keys can never be enumerated (see firestore.rules). */

export const LICENSE_SEATS = 2;

export const LICENSE_KEY_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/* Same alphabet as LICENSE_KEY_CHARS — no 0/O/1/I. (The panel
   regex already uses this class; the store one was looser.) */
export const LICENSE_KEY_RE = /^CS-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

export function generateLicenseKey() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(
    bytes,
    (b) => LICENSE_KEY_CHARS[b % LICENSE_KEY_CHARS.length]
  );
  return `CS-${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars
    .slice(8, 12)
    .join("")}`;
}

/* Firestore Timestamp / {seconds} / ms number / ISO string → ms.
   (Same shape as tsToMs in lib/products.js; duplicated here so this
   module stays importable without the Firebase SDK.) */
export function licenseTsToMs(t) {
  try {
    if (!t) return null;
    if (typeof t === "number") return t;
    if (typeof t.toDate === "function") return t.toDate().getTime();
    if (typeof t.seconds === "number") return t.seconds * 1000;
    const ms = new Date(t).getTime();
    return Number.isNaN(ms) ? null : ms;
  } catch {
    return null;
  }
}

/* One license doc → plain object for the admin panel.
   Doc: {key, email, orderId, status: 'active'|'revoked',
   createdAt, updatedAt, activations: [{machineId, machineName,
   activatedAt, lastSeen, status: 'active'|'suspended'}]} */
export function normaliseLicense(doc) {
  const d = { id: doc.id, ...doc.data() };
  const activations = Array.isArray(d.activations) ? d.activations : [];
  return {
    id: d.id,
    key: d.key || d.id,
    email: d.email || "",
    orderId: d.orderId || "",
    /* "free-download" for keys minted by /api/free-license; "" for
       paid keys. The admin shows a ফ্রি tag for these. */
    source: d.source || "",
    status: d.status === "revoked" ? "revoked" : "active",
    createdAt: d.createdAt || null,
    updatedAt: d.updatedAt || null,
    activations: activations.map((m) => ({
      machineId: m?.machineId || "",
      machineName: m?.machineName || "—",
      activatedAt: m?.activatedAt || null,
      lastSeen: m?.lastSeen || null,
      status: m?.status === "suspended" ? "suspended" : "active",
    })),
  };
}

/* How many seats are in use right now (active machines only). */
export function activeSeats(license) {
  return (license?.activations || []).filter((m) => m.status === "active")
    .length;
}
