import { initializeApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); /* CRITICAL: The app will break without this line */

const provider = new GoogleAuthProvider();
// Request Sheets scope
provider.addScope("https://www.googleapis.com/auth/spreadsheets");

let isSigningIn = false;
let cachedAccessToken: string | null = typeof window !== "undefined" ? localStorage.getItem("dji_google_access_token") : null;

export const isTokenExpired = (): boolean => {
  if (typeof window === "undefined") return true;
  const token = localStorage.getItem("dji_google_access_token");
  if (!token) return true;
  const timeStr = localStorage.getItem("dji_google_access_token_time");
  if (!timeStr) return true;
  const time = parseInt(timeStr, 10);
  return Date.now() - time > 50 * 60 * 1000; // 50 minutes safety window
};

// Listen to auth state changes
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (isTokenExpired()) {
        cachedAccessToken = null;
        if (typeof window !== "undefined") {
          localStorage.removeItem("dji_google_access_token");
          localStorage.removeItem("dji_google_access_token_time");
        }
      }
      const token = cachedAccessToken || "";
      if (onAuthSuccess) {
        onAuthSuccess(user, token);
      }
    } else {
      cachedAccessToken = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem("dji_google_access_token");
        localStorage.removeItem("dji_google_access_token_time");
      }
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Failed to get access token from Firebase Auth");
    }

    cachedAccessToken = credential.accessToken;
    if (typeof window !== "undefined") {
      localStorage.setItem("dji_google_access_token", cachedAccessToken);
      localStorage.setItem("dji_google_access_token_time", Date.now().toString());
    }
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error("Sign in error:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  if (isTokenExpired()) return null;
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  if (typeof window !== "undefined") {
    localStorage.removeItem("dji_google_access_token");
    localStorage.removeItem("dji_google_access_token_time");
  }
};
