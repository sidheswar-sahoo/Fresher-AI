
import { initializeApp, cert } from "firebase-admin/app";

const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

if (!serviceAccountJson) {
  throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is not configured");
}

const serviceAccount = JSON.parse(serviceAccountJson);

export const app = initializeApp({
  credential: cert(serviceAccount),
});
