/* Free-download license keys — unit + route-core tests.
   Run: `npm test` (node --test, no bundler, no new dependencies).
   The pure helpers (keygen, gate, dedupe) are tested directly.
   mintFreeLicenseForEmail is tested against an in-memory fake
   Firestore: the fake's runTransaction uses optimistic concurrency
   (version counter + retry), so the double-mint race test genuinely
   exercises the transactional re-read. The route wrapper itself is
   tested for its degrade paths (503 not-configured, 400s) with the
   service account unset, as it is live right now. */

import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  FREE_LICENSE_SOURCE,
  cleanFreeEmail,
  cleanProductSlug,
  freeGateLive,
  mintFreeLicenseForEmail,
  pickExistingKey,
} from "../lib/free-license.js";
import { LICENSE_KEY_RE, generateLicenseKey } from "../lib/licenses.js";

const PRODUCT = "creative-shelf";
const BUYER = "buyer@example.com";
const NOW = Date.now();
const HOUR = 3600_000;

/* ---- Fake Firestore (Admin-SDK surface used by the lib) ---- */

const tick = () => new Promise((r) => setTimeout(r, 0));

function createFakeDb(seed = {}) {
  const store = new Map(); // "collection/id" -> data
  let version = 0;

  function matches(data, filters) {
    return filters.every(([f, op, v]) => op === "==" && data[f] === v);
  }
  function snapshot(coll, filters, limitN) {
    const docs = [];
    for (const [pathKey, data] of store) {
      const [c, id] = pathKey.split("/");
      if (c !== coll) continue;
      if (matches(data, filters)) docs.push({ id, data: () => ({ ...data }) });
    }
    const sliced = limitN != null ? docs.slice(0, limitN) : docs;
    return { docs: sliced, empty: sliced.length === 0 };
  }
  function makeQuery(coll, filters = [], limitN = null) {
    return {
      where(f, op, v) {
        return makeQuery(coll, [...filters, [f, op, v]], limitN);
      },
      limit(n) {
        return makeQuery(coll, filters, n);
      },
      async get() {
        await tick();
        return snapshot(coll, filters, limitN);
      },
      _snapshot() {
        return snapshot(coll, filters, limitN);
      },
    };
  }

  const db = {
    collection(coll) {
      return {
        where(f, op, v) {
          return makeQuery(coll, [[f, op, v]]);
        },
        doc(id) {
          return { id, _path: `${coll}/${id}` };
        },
      };
    },
    /* Optimistic-concurrency transaction: the function runs against
       a snapshot; if another transaction committed in between, the
       whole function retries and re-reads — exactly like Firestore.
       The awaits inside force the two concurrent calls to overlap. */
    async runTransaction(fn) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const seenVersion = version;
        const staged = new Map();
        const tx = {
          get: async (q) => {
            await tick();
            return q._snapshot();
          },
          set: (ref, data) => {
            staged.set(ref._path, data);
          },
        };
        const result = await fn(tx);
        await tick();
        if (version !== seenVersion) continue;
        for (const [p, d] of staged) store.set(p, d);
        version++;
        return result;
      }
      throw new Error("transaction contention: too many retries");
    },
    _count(coll) {
      let n = 0;
      for (const p of store.keys()) if (p.startsWith(`${coll}/`)) n++;
      return n;
    },
    _all(coll) {
      const out = [];
      for (const [p, d] of store) {
        const [c, id] = p.split("/");
        if (c === coll) out.push({ id, ...d });
      }
      return out;
    },
  };

  for (const [coll, docs] of Object.entries(seed)) {
    for (const d of docs) store.set(`${coll}/${d.id}`, { ...d });
  }
  return db;
}

const liveCampaign = (over = {}) => ({
  id: "camp1",
  productSlug: PRODUCT,
  type: "free",
  percent: 100,
  title: "Free launch",
  startsAt: NOW - HOUR,
  endsAt: NOW + HOUR,
  active: true,
  ...over,
});
const paidKeyDoc = (email, key = "CS-PAID-KEY-0001") => ({
  id: key,
  key,
  email,
  orderId: "order-1",
  status: "active",
  source: "order",
  activations: [],
});
const freeKeyDoc = (email, key = "CS-FREE-KEY-0001") => ({
  id: key,
  key,
  email,
  orderId: null,
  status: "active",
  source: FREE_LICENSE_SOURCE,
  activations: [],
});

/* ---- Keygen ---- */

describe("generateLicenseKey", () => {
  it("makes 200 unique keys, all regex-valid, no 0/O/1/I", () => {
    const keys = new Set();
    for (let i = 0; i < 200; i++) {
      const k = generateLicenseKey();
      assert.match(k, LICENSE_KEY_RE);
      assert.ok(!/[0O1I]/.test(k), `ambiguous char in ${k}`);
      keys.add(k);
    }
    assert.equal(keys.size, 200);
  });
});

describe("cleaners", () => {
  it("cleanFreeEmail lowercases, trims, rejects garbage", () => {
    assert.equal(cleanFreeEmail("  Buyer@Example.COM "), "buyer@example.com");
    assert.equal(cleanFreeEmail("not-an-email"), "");
    assert.equal(cleanFreeEmail(""), "");
  });
  it("cleanProductSlug trims and caps length", () => {
    assert.equal(cleanProductSlug(" creative-shelf "), "creative-shelf");
    assert.equal(cleanProductSlug("x".repeat(200)).length, 128);
  });
});

/* ---- Gate (pure) ---- */

describe("freeGateLive", () => {
  const liveFree = { type: "free", productSlug: PRODUCT, startsAt: NOW - HOUR, endsAt: NOW + HOUR, active: true, title: "t" };
  it("opens for a live free campaign", () => {
    assert.deepEqual(freeGateLive({ campaigns: [liveFree], productSlug: PRODUCT }).ok, true);
  });
  it("stays closed for an expired free campaign", () => {
    assert.equal(freeGateLive({ campaigns: [{ ...liveFree, endsAt: NOW - HOUR }], productSlug: PRODUCT }).ok, false);
  });
  it("stays closed for a percent campaign", () => {
    assert.equal(freeGateLive({ campaigns: [{ ...liveFree, type: "percent", percent: 50 }], productSlug: PRODUCT }).ok, false);
  });
  it("stays closed for a free campaign on another product", () => {
    assert.equal(freeGateLive({ campaigns: [{ ...liveFree, productSlug: "other" }], productSlug: PRODUCT }).ok, false);
  });
  it("opens for a personal free offer", () => {
    assert.equal(freeGateLive({ offer: { type: "free", productSlug: PRODUCT }, productSlug: PRODUCT }).ok, true);
  });
  it("stays closed for a personal percent offer", () => {
    assert.equal(freeGateLive({ offer: { type: "percent", productSlug: PRODUCT }, productSlug: PRODUCT }).ok, false);
  });
  it("opens for a live free promo", () => {
    assert.equal(
      freeGateLive({ promo: { type: "free", productSlug: PRODUCT, code: "FREE100", startsAt: NOW - HOUR, endsAt: NOW + HOUR, active: true }, productSlug: PRODUCT }).ok,
      true
    );
  });
  it("stays closed for an expired free promo", () => {
    assert.equal(
      freeGateLive({ promo: { type: "free", productSlug: PRODUCT, code: "FREE100", startsAt: NOW - HOUR, endsAt: NOW - 1000, active: true }, productSlug: PRODUCT }).ok,
      false
    );
  });
});

/* ---- Dedupe (free-only) ---- */

describe("pickExistingKey (free-only)", () => {
  it("returns the active free key", () => {
    assert.deepEqual(pickExistingKey([freeKeyDoc(BUYER)]), { key: "CS-FREE-KEY-0001", existing: true });
  });
  it("returns null for an email with ONLY a paid key (paid keys are never returned)", () => {
    assert.equal(pickExistingKey([paidKeyDoc(BUYER)]), null);
  });
  it("prefers the free key when both exist", () => {
    assert.deepEqual(
      pickExistingKey([paidKeyDoc(BUYER), freeKeyDoc(BUYER, "CS-FREE-KEY-0002")]),
      { key: "CS-FREE-KEY-0002", existing: true }
    );
  });
  it("returns revoked when every key is revoked", () => {
    assert.deepEqual(pickExistingKey([{ ...freeKeyDoc(BUYER), status: "revoked" }]), { revoked: true });
  });
  it("returns revoked for a revoked free key even with an active paid key (never undo a revoke)", () => {
    assert.deepEqual(
      pickExistingKey([paidKeyDoc(BUYER), { ...freeKeyDoc(BUYER), status: "revoked" }]),
      { revoked: true }
    );
  });
  it("returns null for no licenses", () => {
    assert.equal(pickExistingKey([]), null);
  });
});

/* ---- Mint core (fake db) ---- */

describe("mintFreeLicenseForEmail", () => {
  it("(a1) REGRESSION — paid key only + NO live offer: 403, NO key in the response", async () => {
    const db = createFakeDb({ licenses: [paidKeyDoc(BUYER)] });
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT });
    assert.equal(res.ok, false);
    assert.equal(res.error, "no-free-offer");
    assert.ok(!("key" in res), "response must not contain a key");
    assert.equal(db._count("licenses"), 1);
  });

  it("(a2) paid key only + live offer: mints a NEW free key, never returns the paid one", async () => {
    const db = createFakeDb({ licenses: [paidKeyDoc(BUYER)], campaigns: [liveCampaign()] });
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT });
    assert.equal(res.ok, true);
    assert.equal(res.existing, false);
    assert.notEqual(res.key, "CS-PAID-KEY-0001");
    assert.match(res.key, LICENSE_KEY_RE);
    assert.equal(db._count("licenses"), 2);
    const free = db._all("licenses").find((l) => l.source === FREE_LICENSE_SOURCE);
    assert.equal(free.email, BUYER);
    assert.equal(free.status, "active");
  });

  it("(b) REGRESSION — existing free key but NO live offer: 403, key NOT returned (gate runs before dedupe)", async () => {
    const db = createFakeDb({ licenses: [freeKeyDoc(BUYER)] });
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT });
    assert.equal(res.ok, false);
    assert.equal(res.error, "no-free-offer");
    assert.ok(!("key" in res), "response must not contain the existing key");
  });

  it("existing free key + live offer: returns it, mints nothing", async () => {
    const db = createFakeDb({ licenses: [freeKeyDoc(BUYER)], campaigns: [liveCampaign()] });
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT });
    assert.deepEqual(res, { ok: true, key: "CS-FREE-KEY-0001", existing: true });
    assert.equal(db._count("licenses"), 1);
  });

  it("no offer at all: 403, nothing minted", async () => {
    const db = createFakeDb({});
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT });
    assert.equal(res.ok, false);
    assert.equal(res.error, "no-free-offer");
    assert.equal(db._count("licenses"), 0);
  });

  it("revoked-only + live offer: 403 revoked, nothing minted", async () => {
    const db = createFakeDb({
      licenses: [{ ...freeKeyDoc(BUYER), status: "revoked" }],
      campaigns: [liveCampaign()],
    });
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT });
    assert.equal(res.ok, false);
    assert.equal(res.error, "revoked");
    assert.equal(db._count("licenses"), 1);
  });

  it("mints via a live personal free offer (no campaign)", async () => {
    const db = createFakeDb({
      offers: [{ id: "off1", email: BUYER, productSlug: PRODUCT, type: "free", percent: 100, note: "gift" }],
    });
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT });
    assert.equal(res.ok, true);
    assert.equal(res.source, "offer");
    assert.equal(db._count("licenses"), 1);
  });

  it("mints via a live free promo code", async () => {
    const db = createFakeDb({
      promocodes: [{ id: "p1", code: "FREE100", productSlug: PRODUCT, type: "free", percent: 100, startsAt: NOW - HOUR, endsAt: NOW + HOUR, active: true }],
    });
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT, promoCode: "free100" });
    assert.equal(res.ok, true);
    assert.equal(res.source, "promo");
  });

  it("wrong-product free campaign: 403, nothing minted", async () => {
    const db = createFakeDb({ campaigns: [liveCampaign({ productSlug: "other-product" })] });
    const res = await mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT });
    assert.equal(res.ok, false);
    assert.equal(res.error, "no-free-offer");
    assert.equal(db._count("licenses"), 0);
  });

  it("(c) REGRESSION — double-mint race: two concurrent mints make exactly ONE key, both get the same key", async () => {
    const db = createFakeDb({ campaigns: [liveCampaign()] });
    const [r1, r2] = await Promise.all([
      mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT }),
      mintFreeLicenseForEmail(db, { email: BUYER, productSlug: PRODUCT }),
    ]);
    assert.equal(r1.ok, true);
    assert.equal(r2.ok, true);
    assert.equal(r1.key, r2.key, "both callers must receive the same key");
    assert.equal(db._count("licenses"), 1, "exactly one license doc may exist");
    const flags = [r1.existing, r2.existing].sort();
    assert.deepEqual(flags, [false, true], "one mint, one dedupe-hit");
  });
});

/* ---- Route wrapper degrade paths (service account unset) ---- */

describe("POST /api/free-license (degrade)", () => {
  it("returns 503 not-configured when the service account is unset", async () => {
    const { POST } = await import("../app/api/free-license/route.js");
    const req = new Request("http://localhost/api/free-license", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
      body: JSON.stringify({ email: BUYER, productSlug: PRODUCT }),
    });
    const res = await POST(req);
    assert.equal(res.status, 503);
    assert.deepEqual(await res.json(), { ok: false, error: "not-configured" });
  });

  it("returns 400 for a bad email", async () => {
    const { POST } = await import("../app/api/free-license/route.js");
    const req = new Request("http://localhost/api/free-license", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
      body: JSON.stringify({ email: "nope", productSlug: PRODUCT }),
    });
    const res = await POST(req);
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { ok: false, error: "bad-request" });
  });

  it("returns 400 for invalid JSON", async () => {
    const { POST } = await import("../app/api/free-license/route.js");
    const req = new Request("http://localhost/api/free-license", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.3" },
      body: "{not json",
    });
    const res = await POST(req);
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { ok: false, error: "bad-request" });
  });
});
