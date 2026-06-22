import { doc, setDoc } from "firebase/firestore";
import { db } from "./firebaseAuth";
import { RegistrationItem } from "../types";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {},
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const saveRegistrationLocal = async (item: Omit<RegistrationItem, "createdAt" | "synced" | "socialLink"> & { socialLink?: string }) => {
  const createdAt = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const newItem: RegistrationItem = {
    ...item,
    socialLink: item.socialLink || "",
    createdAt,
    synced: false,
  };

  // 1. Save locally to localStorage (instant backup & client view)
  const current = getRegistrationsLocal();
  localStorage.setItem("dji_registrations", JSON.stringify([newItem, ...current]));
  window.dispatchEvent(new Event("dji_registrations_changed"));

  // 2. Write via Backend proxy so it auto-syncs to Google Sheets instantly on server-side
  try {
    const response = await fetch("/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(newItem),
    });

    if (response.ok) {
      const resData = await response.json();
      console.log("[Backend Sync] Central server sync registered:", resData);
      if (resData.synced) {
        // Mark local cache as synced immediately!
        markLocalRegistrationsAsSynced([item.id]);
      }
    } else {
      console.warn("[Backend Sync] Backend server sync returned non-ok status:", response.statusText);
      throw new Error("Backend server sync offline");
    }
  } catch (error) {
    console.warn("[Backend Sync] Sync failed, falling back to direct client-to-Firestore central write:", error);
    
    // 3. Fallback: Write directly to central Firestore database from the browser
    const path = `registrations/${item.id}`;
    try {
      await setDoc(doc(db, "registrations", item.id), {
        id: item.id,
        type: item.type,
        fullname: item.fullname,
        phone: item.phone,
        email: item.email,
        detail: item.detail,
        socialLink: item.socialLink || "",
        createdAt,
        synced: false,
      });
      console.log(`Saved registration ${item.id} to central Firestore database via client fallback.`);
    } catch (fsError) {
      handleFirestoreError(fsError, OperationType.WRITE, path);
    }
  }
};

export const getRegistrationsLocal = (): RegistrationItem[] => {
  const raw = localStorage.getItem("dji_registrations");
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
};

export const markLocalRegistrationsAsSynced = (ids: string[]) => {
  const current = getRegistrationsLocal();
  const updated = current.map((item) => {
    if (ids.includes(item.id)) {
      return { ...item, synced: true };
    }
    return item;
  });
  localStorage.setItem("dji_registrations", JSON.stringify(updated));
  window.dispatchEvent(new Event("dji_registrations_changed"));
};

export const clearLocalStorageRegistrations = () => {
  localStorage.removeItem("dji_registrations");
  window.dispatchEvent(new Event("dji_registrations_changed"));
};
