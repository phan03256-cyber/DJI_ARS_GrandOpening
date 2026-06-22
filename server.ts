import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import admin from "firebase-admin";
import firebaseConfig from "./firebase-applet-config.json";

const app = express();
const PORT = 3000;

// Initialize Firebase Admin with internal service account credentials
admin.initializeApp({
  projectId: firebaseConfig.projectId,
});
const dbServer = admin.firestore();
dbServer.settings({
  databaseId: firebaseConfig.firestoreDatabaseId
});

app.use(express.json());

// API Route for secure, direct backend registration and auto-broadcast to Google Sheets
app.post("/api/register", async (req, res) => {
  try {
    const registration = req.body;
    if (!registration || !registration.id) {
      return res.status(400).json({ error: "Missing registration id" });
    }

    console.log(`[Backend API] Received registration form submission for: ${registration.fullname} (${registration.type})`);

    // 1. Write the record to central cloud Firestore database
    const docRef = dbServer.collection("registrations").doc(registration.id);
    await docRef.set({
      ...registration,
      synced: false
    });

    // 2. Fetch Spreadsheet settings saved by the connected administrator
    const configRef = dbServer.collection("admin_configs").doc("google_sheets");
    const configSnap = await configRef.get();

    let syncedOnServer = false;

    if (configSnap.exists) {
      const configData = configSnap.data();
      const { spreadsheetId, accessToken } = configData || {};

      if (spreadsheetId && accessToken) {
        try {
          console.log(`[Backend Info] Attempting immediate Google Sheets append. Target Sheet ID: ${spreadsheetId.substring(0, 12)}...`);
          const currentSyncTime = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

          const valuesPayload = [[
            registration.id,
            registration.type,
            registration.fullname,
            registration.phone,
            registration.email,
            registration.detail,
            registration.socialLink || "N/A",
            registration.createdAt,
            currentSyncTime
          ]];

          const range = "Registrations!A1";
          const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;

          const sheetRes = await fetch(url, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              range,
              majorDimension: "ROWS",
              values: valuesPayload
            })
          });

          if (sheetRes.ok) {
            console.log(`[Backend Auto-Sync] SUCCESS! Synced registration ID ${registration.id} straight to spreadsheet.`);
            await docRef.update({ synced: true });
            syncedOnServer = true;
          } else {
            const errBody = await sheetRes.text();
            console.warn(`[Backend Auto-Sync] Sync failed. Google Sheets API response status: ${sheetRes.status} - ${errBody}`);
          }
        } catch (syncErr) {
          console.error("[Backend Auto-Sync] Stale access token or connection issue: ", syncErr);
        }
      } else {
        console.log("[Backend Info] Auto-sync skipped: spreadsheetId or accessToken is not yet configured or is empty.");
      }
    } else {
      console.log("[Backend Info] Auto-sync skipped: No 'admin_configs/google_sheets' document found in Firestore.");
    }

    return res.json({ success: true, synced: syncedOnServer });
  } catch (err: any) {
    console.error("[Backend Exception] /api/register crashed: ", err);
    return res.status(500).json({ error: err.message || "Internal server error" });
  }
});

// Serve static assets in production or fallback to Vite middleware in development
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Port Gateway] Server running on http://localhost:${PORT}`);
  });
}

start();
