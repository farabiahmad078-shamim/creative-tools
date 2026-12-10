/* POST /api/license — the license server for Creative Shelf V1.1.3+.
   No firebase-admin and no service account exist for this store, so
   the route talks to Firestore through its REST API with the public
   NEXT_PUBLIC_FIREBASE_API_KEY + NEXT_PUBLIC_FIREBASE_PROJECT_ID —
   exactly what the client SDK does under the hood. The Firestore
   rules (firestore.rules, /licenses) let this route read any single
   license by exact key and update ONLY its `activations` +
   `updatedAt` fields, at most 2 machines, never shrinking — so a
   caller can never forge a key, revoke one, or exceed the seat
   limit through this route, even though it carries no auth token.

   Actions (JSON body {action, key, machineId, machineName, version}):
   - verify:     is this key real and active? (no machine needed)
   - activate:   claim a seat for this machine (idempotent)
   - deactivate: suspend one machine (record kept, seat freed)
   - reactivate: un-suspend one machine when a seat is free
   - download:   key + machine verified → the zip download URL

   Race note (activate/deactivate/reactivate): the write is a
   read-modify-write PATCH — read the doc, change the activations
   array, write it back. Two machines activating at the same instant
   can both read the same array and one write can overwrite the
   other, so the loser must retry (the plugin retries once). It
   cannot exceed 2 seats: the rules reject any activations array
   larger than 2, so the worst case is a failed write, never a
   third seat.

   CORS is wide open (Access-Control-Allow-Origin: *) because the
   CEP panels fetch this cross-origin from file://. Rate limit:
   10 requests / minute per IP, same as /api/send-delivery. Errors
   are always {ok:false, error:'<code>'} JSON — never a stack
   trace. No download URL is ever returned for a revoked key, an
   unknown key, or an inactive machine. */

import { LICENSE_KEY_RE, LICENSE_SEATS } from "../../../lib/licenses";

export const runtime = "nodejs";

const STORE_ORIGIN = "https://creative-tools-shamim-ahmad.vercel.app";
const VERSION_RE = /^(?:3\.\d+\.\d+|1\.1|1\.1\.2|1\.1\.3)$/;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function respond(body, status = 200) {
  return Response.json(body, { status, headers: CORS });
}

/* Tiny in-memory rate limit: 10 requests / minute per IP. */
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const rec = hits.get(ip) || { count: 0, resetAt: now + 60_000 };
  if (now > rec.resetAt) {
    hits.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  rec.count += 1;
  hits.set(ip, rec);
  return rec.count > 10;
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

/* ---- Firestore REST helpers (no admin SDK) ---- */

function firestoreBase() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "";
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "";
  if (!apiKey || !projectId) return null;
  return { apiKey, projectId };
}

function docUrl(key) {
  const { apiKey, projectId } = firestoreBase();
  return (
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/(default)/documents/licenses/${encodeURIComponent(key)}` +
    `?key=${encodeURIComponent(apiKey)}`
  );
}

/* REST field value → plain JS. Only the shapes this route stores
   are decoded: strings, timestamps (kept as ISO strings), arrays
   and maps of those. */
function decodeValue(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v)
    return (v.arrayValue.values || []).map(decodeValue);
  if ("mapValue" in v)
    return Object.fromEntries(
      Object.entries(v.mapValue.fields || {}).map(([k, val]) => [
        k,
        decodeValue(val),
      ])
    );
  return null;
}

function decodeDoc(json) {
  const fields = json?.fields || {};
  const out = {};
  for (const [k, v] of Object.entries(fields)) out[k] = decodeValue(v);
  return out;
}

function encodeActivation(m) {
  return {
    mapValue: {
      fields: {
        machineId: { stringValue: String(m.machineId || "") },
        machineName: { stringValue: String(m.machineName || "") },
        activatedAt: { timestampValue: String(m.activatedAt || "") },
        lastSeen: { timestampValue: String(m.lastSeen || "") },
        status: { stringValue: m.status === "suspended" ? "suspended" : "active" },
      },
    },
  };
}

/* Read one license doc by exact key. Returns {found, license} —
   license is the plain decoded doc, or null when missing. */
async function readLicense(key) {
  const res = await fetch(docUrl(key), { method: "GET" });
  if (res.status === 404) return { found: false, license: null };
  if (!res.ok) {
    console.error("[license] firestore-read-failed:", res.status);
    return { found: false, license: null, error: "firestore-error" };
  }
  const json = await res.json().catch(() => null);
  if (!json || typeof json !== "object") {
    return { found: false, license: null, error: "firestore-error" };
  }
  const license = decodeDoc(json);
  if (!license.key) license.key = key;
  if (!Array.isArray(license.activations)) license.activations = [];
  return { found: true, license };
}

/* Write back ONLY activations + updatedAt (the fields the rules
   allow a non-admin claim to touch). Returns true on success. */
async function writeActivations(key, activations) {
  const now = new Date().toISOString();
  const url =
    docUrl(key) +
    "&updateMask.fieldPaths=activations&updateMask.fieldPaths=updatedAt";
  const res = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fields: {
        activations: {
          arrayValue: { values: activations.map(encodeActivation) },
        },
        updatedAt: { timestampValue: now },
      },
    }),
  });
  if (!res.ok) {
    console.error("[license] firestore-write-failed:", res.status);
    return false;
  }
  return true;
}

/* ---- shared shapes ---- */

function licenseSummary(license) {
  const machines = (license.activations || []).map((m) => ({
    machineId: m.machineId || "",
    machineName: m.machineName || "—",
    activatedAt: m.activatedAt || null,
    lastSeen: m.lastSeen || null,
    status: m.status === "suspended" ? "suspended" : "active",
  }));
  return {
    email: license.email || "",
    status: license.status === "revoked" ? "revoked" : "active",
    seatsUsed: machines.filter((m) => m.status === "active").length,
    seatsTotal: LICENSE_SEATS,
    machines,
    createdAt: license.createdAt || null,
  };
}

function activeMachines(license) {
  return (license.activations || []).filter((m) => m.status === "active");
}

function cleanMachineId(v) {
  const s = String(v || "").trim();
  return s.length >= 1 && s.length <= 128 ? s : "";
}

function cleanMachineName(v) {
  return String(v || "").trim().slice(0, 128);
}

/* ---- route ---- */

export async function POST(req) {
  let body = null;
  try {
    body = await req.json();
  } catch {
    return respond({ ok: false, error: "bad-request" }, 400);
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return respond({ ok: false, error: "rate-limited" }, 429);
  }

  if (!firestoreBase()) {
    console.error("[license] not-configured: Firebase env vars missing");
    return respond({ ok: false, error: "not-configured" }, 503);
  }

  const action = String(body?.action || "");
  const key = String(body?.key || "").trim().toUpperCase();
  if (
    !["verify", "activate", "deactivate", "reactivate", "download"].includes(
      action
    )
  ) {
    return respond({ ok: false, error: "bad-request" }, 400);
  }
  if (!LICENSE_KEY_RE.test(key)) {
    return respond({ ok: false, error: "bad-request" }, 400);
  }

  let read;
  try {
    read = await readLicense(key);
  } catch {
    return respond({ ok: false, error: "firestore-error" }, 503);
  }
  if (read.error) {
    return respond({ ok: false, error: "firestore-error" }, 503);
  }
  if (!read.found) {
    return respond({ ok: false, error: "not_found" }, 404);
  }
  const license = read.license;
  if (license.status === "revoked") {
    return respond({ ok: false, error: "revoked" }, 403);
  }

  /* verify needs no machine — just key + status. */
  if (action === "verify") {
    return respond({ ok: true, license: licenseSummary(license) });
  }

  const machineId = cleanMachineId(body?.machineId);
  if (!machineId) {
    return respond({ ok: false, error: "bad-request" }, 400);
  }
  const machineName = cleanMachineName(body?.machineName);
  const now = new Date().toISOString();
  const machines = license.activations || [];
  const mine = machines.find((m) => m.machineId === machineId);

  if (action === "activate") {
    if (mine && mine.status === "active") {
      /* Idempotent: this machine is already in — touch lastSeen
         and return the summary. */
      mine.lastSeen = now;
      const ok = await writeActivations(key, machines).catch(() => false);
      if (!ok) return respond({ ok: false, error: "firestore-error" }, 503);
      return respond({ ok: true, license: licenseSummary(license) });
    }
    if (activeMachines(license).length >= LICENSE_SEATS) {
      const actives = activeMachines(license).map((m) => ({
        machineId: m.machineId,
        machineName: m.machineName,
        activatedAt: m.activatedAt,
        lastSeen: m.lastSeen,
      }));
      return respond(
        { ok: false, error: "seats_full", license: { machines: actives } },
        409
      );
    }
    if (mine) {
      /* Was suspended — re-activate the same record instead of
         appending a duplicate. */
      mine.status = "active";
      mine.lastSeen = now;
      if (machineName) mine.machineName = machineName;
    } else {
      machines.push({
        machineId,
        machineName: machineName || "Unknown PC",
        activatedAt: now,
        lastSeen: now,
        status: "active",
      });
    }
    const ok = await writeActivations(key, machines).catch(() => false);
    if (!ok) return respond({ ok: false, error: "firestore-error" }, 503);
    return respond({ ok: true, license: licenseSummary(license) });
  }

  if (action === "deactivate") {
    if (!mine) {
      return respond({ ok: false, error: "machine_not_found" }, 404);
    }
    /* Record kept, only the status flips — the admin can undo it. */
    mine.status = "suspended";
    mine.lastSeen = now;
    const ok = await writeActivations(key, machines).catch(() => false);
    if (!ok) return respond({ ok: false, error: "firestore-error" }, 503);
    return respond({ ok: true, license: licenseSummary(license) });
  }

  if (action === "reactivate") {
    if (!mine) {
      return respond({ ok: false, error: "machine_not_found" }, 404);
    }
    if (mine.status === "active") {
      return respond({ ok: true, license: licenseSummary(license) });
    }
    if (activeMachines(license).length >= LICENSE_SEATS) {
      const actives = activeMachines(license).map((m) => ({
        machineId: m.machineId,
        machineName: m.machineName,
        activatedAt: m.activatedAt,
        lastSeen: m.lastSeen,
      }));
      return respond(
        { ok: false, error: "seats_full", license: { machines: actives } },
        409
      );
    }
    mine.status = "active";
    mine.lastSeen = now;
    const ok = await writeActivations(key, machines).catch(() => false);
    if (!ok) return respond({ ok: false, error: "firestore-error" }, 503);
    return respond({ ok: true, license: licenseSummary(license) });
  }

  /* download */
  const version = String(body?.version || "").trim();
  if (!VERSION_RE.test(version)) {
    return respond({ ok: false, error: "bad-request" }, 400);
  }
  if (!mine || mine.status !== "active") {
    return respond({ ok: false, error: "machine_not_active" }, 403);
  }
  const fileName = `Creative_Shelf_v${version}.zip`;
  const downloadUrl = `${STORE_ORIGIN}/downloads/${fileName}`;
  /* Only hand out the link when that exact build is actually
     published on the store. */
  let live = false;
  try {
    const head = await fetch(downloadUrl, { method: "HEAD" });
    live = head.ok;
  } catch {
    live = false;
  }
  if (!live) {
    return respond({ ok: false, error: "not_published" }, 404);
  }
  return respond({ ok: true, downloadUrl, fileName, version });
}
