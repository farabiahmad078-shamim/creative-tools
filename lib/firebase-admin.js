/* Server-side Firebase Admin SDK (lazy, server routes only).
   Used ONLY where the public Firestore rules forbid a write — minting
   license docs for free downloads. The service-account JSON lives in
   the server-only env var FIREBASE_SERVICE_ACCOUNT (Vercel dashboard
   → project → Settings → Environment Variables, Production only,
   sensitive). It is NEVER a NEXT_PUBLIC_ var and never appears in
   the repo, in chat, or in memory. When the var is missing, invalid,
   or the key is rejected, getAdminDb() returns null and callers
   degrade to a 503 `not-configured` instead of throwing. */

import { initializeApp, getApps, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

let warned = false;

export function getAdminDb() {
  try {
    if (getApps().length) return getFirestore();
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT || "";
    if (!raw) return null;
    let creds = null;
    try {
      creds = JSON.parse(raw);
    } catch {
      return null;
    }
    if (
      !creds ||
      typeof creds !== "object" ||
      typeof creds.private_key !== "string" ||
      typeof creds.client_email !== "string"
    ) {
      return null;
    }
    const app = initializeApp({
      credential: cert(creds),
      projectId:
        creds.project_id ||
        process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
        undefined,
    });
    return getFirestore(app);
  } catch (e) {
    if (!warned) {
      warned = true;
      console.error(
        "[firebase-admin] init failed:",
        e?.message || e
      );
    }
    return null;
  }
}
