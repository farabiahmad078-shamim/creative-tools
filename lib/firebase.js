/* Firebase for Creative Tools — lazy, and safe when NOT configured.
   The config comes only from NEXT_PUBLIC_FIREBASE_* environment
   variables (set in the Vercel dashboard — see FIREBASE-SETUP-BN.md).
   No real keys are ever hardcoded here. The firebase SDK is loaded
   with dynamic import() inside getFirebase(), so pages that never
   touch Firebase never download the SDK — and the build works with
   no env vars at all: firebaseConfigured is simply false and every
   caller falls back to the built-in data / localStorage behaviour. */

export const ADMIN_EMAIL = "shamim.visuals.bd@gmail.com";

export const firebaseConfigured =
  typeof process.env.NEXT_PUBLIC_FIREBASE_API_KEY === "string" &&
  process.env.NEXT_PUBLIC_FIREBASE_API_KEY.length > 0 &&
  typeof process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID === "string" &&
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID.length > 0;

let cached = null;

export async function getFirebase() {
  if (!firebaseConfigured) return null;
  if (cached) return cached;
  const { initializeApp, getApps } = await import("firebase/app");
  const { getFirestore } = await import("firebase/firestore");
  const { getAuth } = await import("firebase/auth");
  const app = getApps().length
    ? getApps()[0]
    : initializeApp({
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
      });
  cached = { app, db: getFirestore(app), auth: getAuth(app) };
  return cached;
}
