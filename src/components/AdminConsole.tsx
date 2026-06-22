import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Database, 
  Sheet, 
  RefreshCcw, 
  User, 
  LogOut, 
  PlusCircle, 
  Check, 
  AlertTriangle, 
  X, 
  Copy, 
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { 
  initAuth, 
  googleSignIn, 
  logout, 
  getAccessToken,
  db
} from "../lib/firebaseAuth";
import { 
  collection, 
  query, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc,
  setDoc
} from "firebase/firestore";
import { 
  getRegistrationsLocal, 
  markLocalRegistrationsAsSynced, 
  clearLocalStorageRegistrations 
} from "../lib/registrationsStorage";
import { 
  createSpreadsheet, 
  appendRegistrations 
} from "../lib/googleSheets";
import { RegistrationItem } from "../types";

interface AdminConsoleProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminConsole({ isOpen, onClose }: AdminConsoleProps) {
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [user, setUser] = useState<any | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [needAuth, setNeedAuth] = useState<boolean>(true);
  
  // Sheet configurations
  const [spreadsheetId, setSpreadsheetId] = useState<string>("");
  const [spreadsheetIdInput, setSpreadsheetIdInput] = useState<string>("");
  const [syncing, setSyncing] = useState<boolean>(false);
  const [creatingSheet, setCreatingSheet] = useState<boolean>(false);
  const [notification, setNotification] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  // Helper to persist current spreadsheet ID and access token to the backend config in Firestore
  const saveSheetsConfigToCloud = async (id: string, token: string | null, email: string) => {
    if (email !== "phan03256@gmail.com" || !token || !id) return;
    try {
      await setDoc(doc(db, "admin_configs", "google_sheets"), {
        spreadsheetId: id,
        accessToken: token,
        email: email,
        updatedAt: new Date().toISOString()
      });
      console.log("[Cloud Config] Persisted Google Sheets sync session directly to cloud sync DB!");
    } catch (e) {
      console.error("[Cloud Config] Failed to update Sheets sync config centrally:", e);
    }
  };

  // Monitor registrations and auth states on load
  useEffect(() => {
    // 1. Fetch local fallback registrations immediately
    const fetchLocalData = () => {
      setRegistrations(getRegistrationsLocal());
    };
    fetchLocalData();

    // 2. Load stored Spreadsheet ID
    const storedId = localStorage.getItem("dji_spreadsheet_id") || "1VVoIGcZiPMnXbvBJGb8oG_On-xWvN-vEcpRdwr6TdpQ";
    setSpreadsheetId(storedId);
    setSpreadsheetIdInput(storedId);
    if (!localStorage.getItem("dji_spreadsheet_id")) {
      localStorage.setItem("dji_spreadsheet_id", "1VVoIGcZiPMnXbvBJGb8oG_On-xWvN-vEcpRdwr6TdpQ");
    }

    // 3. Listen to local changes (fallback / individual device update)
    window.addEventListener("dji_registrations_changed", fetchLocalData);

    // 4. Listen to auth state & load central Firestore data
    let unsubscribeFirestore: (() => void) | null = null;
    const unsubscribeAuth = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        setNeedAuth(false);

        // Save fresh token & spreadsheetId to Cloud so other users can sync automatically!
        saveSheetsConfigToCloud(storedId, token, currentUser.email || "");

        // When successfully signed in, replace local data with real-time Firestore stream of ALL submissions
        const q = query(collection(db, "registrations"), orderBy("createdAt", "desc"));
        unsubscribeFirestore = onSnapshot(
          q,
          (snapshot) => {
            const list: RegistrationItem[] = [];
            snapshot.forEach((doc) => {
              list.push(doc.data() as RegistrationItem);
            });
            setRegistrations(list);
          },
          (error) => {
            console.error("Central registrations database fetch failed:", error);
            fetchLocalData(); // fallback
          }
        );
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setNeedAuth(true);
        if (unsubscribeFirestore) {
          unsubscribeFirestore();
          unsubscribeFirestore = null;
        }
        fetchLocalData();
      }
    );

    return () => {
      window.removeEventListener("dji_registrations_changed", fetchLocalData);
      unsubscribeAuth();
      if (unsubscribeFirestore) {
        unsubscribeFirestore();
      }
    };
  }, []);

  // 5. Silent background auto-sync whenever the authorized administrator is connected and there are unsynced rows
  useEffect(() => {
    if (!accessToken || !spreadsheetId || !user || user.email !== "phan03256@gmail.com" || syncing) return;

    const pendingRows = registrations.filter(r => !r.synced);
    if (pendingRows.length === 0) return;

    const triggerSilentSync = async () => {
      setSyncing(true);
      try {
        console.log(`[Auto-Sync] Found ${pendingRows.length} unsynced entries. Synchronizing instantly to Google Sheets...`);
        await appendRegistrations(accessToken, spreadsheetId, pendingRows);

        // Update central Firestore database synced status for each synced item
        const updatePromises = pendingRows.map(async (row) => {
          try {
            const docRef = doc(db, "registrations", row.id);
            await updateDoc(docRef, { synced: true });
          } catch (err) {
            console.error(`[Auto-Sync] Error updating firestore doc ${row.id}:`, err);
          }
        });
        await Promise.all(updatePromises);

        // Update local backup cache synced status
        const syncedIds = pendingRows.map(r => r.id);
        markLocalRegistrationsAsSynced(syncedIds);

        triggerNotification(`Hệ thống đã tự động đồng bộ ${pendingRows.length} đăng ký mới lên Google Sheets!`, "success");
      } catch (err: any) {
        console.error("[Auto-Sync] Silent sync error:", err);
      } finally {
        setSyncing(false);
      }
    };

    const timer = setTimeout(() => {
      triggerSilentSync();
    }, 1500);

    return () => clearTimeout(timer);
  }, [accessToken, spreadsheetId, user, registrations, syncing]);

  const triggerNotification = (message: string, type: "success" | "error" | "info" = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((prev) => prev?.message === message ? null : prev);
    }, 5000);
  };

  const handleSignIn = async () => {
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        setNeedAuth(false);
        triggerNotification(`Đăng nhập thành công với ${res.user.email}!`, "success");
      }
    } catch (err: any) {
      console.error(err);
      triggerNotification("Có lỗi xảy ra khi xác thực Google API.", "error");
    }
  };

  const handleSignOut = async () => {
    const confirmLogout = window.confirm("Xác nhận đăng xuất khỏi bảng điều khiển Quản trị?");
    if (!confirmLogout) return;

    try {
      await logout();
      setUser(null);
      setAccessToken(null);
      setNeedAuth(true);
      triggerNotification("Đã đăng xuất thành công.", "info");
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSheet = async () => {
    if (!accessToken) {
      triggerNotification("Vui lòng đăng nhập Google trước khi thực hiện.", "error");
      return;
    }

    setCreatingSheet(true);
    try {
      const sheetTitle = `DJI Saigon Centre Registrations_${new Date().toLocaleDateString("vi-VN").replace(/\//g, "-")}`;
      const newSheetId = await createSpreadsheet(accessToken, sheetTitle);
      
      localStorage.setItem("dji_spreadsheet_id", newSheetId);
      setSpreadsheetId(newSheetId);
      setSpreadsheetIdInput(newSheetId);

      // Persist to Central Cloud Config so other devices sync here
      if (user) {
        saveSheetsConfigToCloud(newSheetId, accessToken, user.email || "");
      }

      triggerNotification(`Đã khởi tạo bảng tính Google Sheets thành công! ID: ${newSheetId.substring(0, 10)}...`, "success");
    } catch (err: any) {
      console.error(err);
      triggerNotification("Lỗi tạo Sheets. Có thể Google access token đã hết hạn, vui lòng login lại.", "error");
    } finally {
      setCreatingSheet(false);
    }
  };

  const handleSaveSpreadsheetId = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = spreadsheetIdInput.trim();
    localStorage.setItem("dji_spreadsheet_id", cleanId);
    setSpreadsheetId(cleanId);

    // Persist to Central Cloud Config so other devices sync here
    if (user && accessToken) {
      saveSheetsConfigToCloud(cleanId, accessToken, user.email || "");
    }

    triggerNotification("Đã kết nối Spreadsheet ID thành công!", "success");
  };

  const handleSyncData = async () => {
    if (!accessToken) {
      triggerNotification("Hãy đăng nhập Google trước khi đồng bộ.", "error");
      return;
    }
    if (!spreadsheetId) {
      triggerNotification("Vui lòng Tạo Bảng tính mới hoặc Nhập ID bảng tính hiện có.", "error");
      return;
    }

    const pendingRows = registrations.filter(r => !r.synced);
    if (pendingRows.length === 0) {
      triggerNotification("Hiện không có đăng ký mới nào cần đồng bộ.", "info");
      return;
    }

    const confirmSync = window.confirm(`Bạn muốn đồng bộ ${pendingRows.length} đăng ký mới trực tiếp lên Google Sheets?`);
    if (!confirmSync) return;

    setSyncing(true);
    try {
      await appendRegistrations(accessToken, spreadsheetId, pendingRows);
      
      // Update central synced status in Firestore for each synced item!
      const updatePromises = pendingRows.map(async (row) => {
        try {
          const docRef = doc(db, "registrations", row.id);
          await updateDoc(docRef, { synced: true });
        } catch (err) {
          console.error(`Error updating synced status in Firestore for ${row.id}:`, err);
        }
      });
      await Promise.all(updatePromises);

      // Update local backup cache synced status
      const syncedIds = pendingRows.map(r => r.id);
      markLocalRegistrationsAsSynced(syncedIds);
      
      triggerNotification(`Đồng bộ thành công ${pendingRows.length} dòng đăng ký mới lên Google Sheets!`, "success");
    } catch (err: any) {
      console.error(err);
      triggerNotification("Có lỗi xảy ra trong quá trình truyền dữ liệu lên Google Sheets. Vui lòng kiểm tra lại quyền truy cập hoặc đăng nhập lại.", "error");
    } finally {
      setSyncing(false);
    }
  };

  const handleClearLocalData = () => {
    const confirmClear = window.confirm("Chú ý: Hành động này sẽ xoá toàn bộ lịch sử đăng ký hiện trữ trong LocalStorage này. Đây là thao tác không thể khôi phục. Bạn chắn chắn chứ?");
    if (confirmClear) {
      clearLocalStorageRegistrations();
      triggerNotification("Đã giải phóng bộ nhớ lưu trữ thành công.", "info");
    }
  };

  const unsyncedCount = registrations.filter(r => !r.synced).length;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-end bg-black/80 backdrop-blur-sm">
      {/* Sliding sidebar wrapper */}
      <motion.div 
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "tween", duration: 0.4 }}
        className="w-full max-w-4xl h-full bg-[#111118] border-l border-white/5 flex flex-col justify-between"
      >
        {/* Header Console */}
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-matte-titanium">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded bg-cyber-cyan/15 flex items-center justify-center text-cyber-cyan">
              <Database className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="font-plus-jakarta text-lg font-bold text-white leading-tight uppercase tracking-wider">
                QUẢN TRỊ VIÊN & ĐỒNG BỘ GOOGLE SHEETS
              </h3>
              <p className="text-xs text-gray-400 font-inter">
                Đồng bộ trực tiếp các lượt thông tin khách đăng ký chiến dịch về tài khoản Google Sheets cá nhân.
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/5 text-gray-400 hover:text-white transition-all cursor-pointer focus:outline-none"
            title="Đóng bảng điều khiển"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sync Center Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          
          {/* Notification dynamic panel */}
          <AnimatePresence>
            {notification && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`p-4 rounded-xl text-xs font-inter border flex items-start gap-2.5 ${
                  notification.type === "success" 
                    ? "bg-green-500/10 text-green-400 border-green-500/20" 
                    : notification.type === "error" 
                    ? "bg-red-500/10 text-red-400 border-red-500/20" 
                    : "bg-blue-500/10 text-blue-300 border-blue-500/20"
                }`}
              >
                {notification.type === "success" && <Check className="w-4 h-4 shrink-0" />}
                {notification.type === "error" && <AlertTriangle className="w-4 h-4 shrink-0" />}
                {notification.type === "info" && <Database className="w-4 h-4 shrink-0" />}
                <span>{notification.message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Stats Panel */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-obsidian-black/55 border border-white/5 relative overflow-hidden">
              <span className="text-[10px] font-mono font-bold text-gray-500 uppercase">TỔNG RECORD ĐĂNG KÝ</span>
              <strong className="block text-3xl font-plus-jakarta font-bold text-white mt-1">
                {registrations.length}
              </strong>
            </div>

            <div className="p-5 rounded-2xl bg-obsidian-black/55 border border-white/5 relative overflow-hidden">
              <span className="text-[10px] font-mono font-bold text-[#E5A93C] uppercase">CHƯA ĐỒNG BỘ SHEETS</span>
              <div className="flex items-baseline gap-2 mt-1">
                <strong className={`block text-3xl font-plus-jakarta font-bold ${unsyncedCount > 0 ? "text-[#E5A93C]" : "text-gray-400"}`}>
                  {unsyncedCount}
                </strong>
                {unsyncedCount > 0 && (
                  <span className="animate-ping w-2 h-2 rounded-full bg-[#E5A93C]" />
                )}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-obsidian-black/55 border border-white/5 relative overflow-hidden">
              <span className="text-[10px] font-mono font-bold text-cyber-cyan uppercase">ĐÃ ĐỒNG BỘ SHEETS</span>
              <strong className="block text-3xl font-plus-jakarta font-bold text-cyber-cyan mt-1">
                {registrations.filter(r => r.synced).length}
              </strong>
            </div>
          </div>

          {/* Block 1: Connection & API Authenticator Setup */}
          <div className="p-6 bg-obsidian-black/40 border border-white/5 rounded-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-plus-jakarta text-sm font-bold text-white tracking-wide uppercase">
                  Bước 1: Kết nối Tài khoản Google Quản Trị
                </h4>
                <p className="text-xs text-gray-400 font-inter">
                  Quyền lưu trữ dữ liệu vào bảng tính của bạn được kiểm soát an toàn bởi Google Identity.
                </p>
              </div>

              {needAuth ? (
                <button
                  onClick={handleSignIn}
                  className="gsi-material-button transition-transform active:scale-95 duration-200"
                >
                  <div className="gsi-material-button-state"></div>
                  <div className="gsi-material-button-content-wrapper">
                    <div className="gsi-material-button-icon">
                      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: "block" }}>
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                        <path fill="none" d="M0 0h48v48H0z"></path>
                      </svg>
                    </div>
                    <span className="gsi-material-button-contents font-inter text-xs font-semibold">Sign in with Google</span>
                  </div>
                </button>
              ) : (
                <div className="flex items-center gap-4 bg-[#14141E] p-3 rounded-xl border border-white/5">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName} referrerPolicy="no-referrer" className="w-8 h-8 rounded-full border border-[#E5A93C]/20" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-cyber-cyan/10 flex items-center justify-center text-cyber-cyan">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                  <div className="text-left font-inter text-xs">
                    <strong className="text-white block font-medium max-w-[140px] truncate leading-tight">{user?.displayName || "Administrator"}</strong>
                    <span className="text-gray-500 block truncate max-w-[140px]">{user?.email}</span>
                  </div>
                  <button
                    onClick={handleSignOut}
                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                    title="Đăng xuất"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Expired / Missing Token Notice block */}
            {!needAuth && !accessToken && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-inter text-left mt-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-red-400 font-bold">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>MÃ ĐỒNG BỘ GOOGLE SHEETS HẾT HẠN</span>
                  </div>
                  <p className="text-gray-300 text-[11px] leading-relaxed max-w-xl">
                    Cơ chế bảo mật của Google tự động làm hết hiệu lực token sau <strong className="text-white">1 giờ</strong>. Khi hết hạn, dữ liệu form đăng ký mới từ khách hàng sẽ tạm thời lưu trữ an toàn dưới trạng thái <strong className="text-anodized-gold font-mono">PENDING SYNC</strong>. 
                    Chỉ cần bấm nút bên cạnh để lấy token mới và kích hoạt auto-sync đồng bộ tất cả lên Sheets trong nháy mắt.
                  </p>
                </div>
                <button
                  onClick={handleSignIn}
                  className="px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white font-bold uppercase tracking-wider rounded-xl text-[11px] transition-all cursor-pointer shadow-md shrink-0 focus:outline-none"
                >
                  LÀM MỚI GOOGLE ACCESS TOKEN
                </button>
              </div>
            )}
          </div>

          {/* Block 2: Target Google Sheet Linking */}
          <div className="p-6 bg-obsidian-black/40 border border-white/5 rounded-2xl space-y-6">
            <div>
              <h4 className="font-plus-jakarta text-sm font-bold text-white tracking-wide uppercase">
                Bước 2: Cấu hình Bảng tính Mục tiêu
              </h4>
              <p className="text-xs text-gray-400 font-inter mt-0.5">
                Chỉ định hoặc tạo một trang tính Google Sheet trống để ghi danh sách dữ liệu.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Option A: Quick Create */}
              <div className="bg-[#14141E]/45 border border-white/5 rounded-xl p-5 space-y-4 text-left">
                <span className="text-[10px] font-mono bg-cyber-cyan/10 text-cyber-cyan px-2 py-0.5 rounded font-bold uppercase tracking-wider">LỰA CHỌN A: KHỞI TẠO TỰ ĐỘNG</span>
                <p className="text-xs text-gray-300 leading-relaxed font-inter">
                  Hệ thống của chúng tôi sẽ tự động mở và dán tiêu chuẩn cột, căn chỉnh cột dữ liệu, cấu hình bảo mật đúng chuẩn.
                </p>
                <button
                  onClick={handleCreateSheet}
                  disabled={needAuth || creatingSheet}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                    needAuth || creatingSheet
                      ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/5"
                      : "bg-[#E5A93C]/20 text-cyber-cyan border border-cyber-cyan/35 hover:bg-[#E5A93C]/30 active:scale-95 shadow-glow-cyan"
                  }`}
                >
                  <PlusCircle className="w-4 h-4 shrink-0" />
                  {creatingSheet ? "ĐANG TẠO BẢNG TÍNH..." : "TẠO GOOGLE SHEETS MỚI"}
                </button>
              </div>

              {/* Option B: Manual Input ID */}
              <div className="bg-[#14141E]/45 border border-white/5 rounded-xl p-5 space-y-4">
                <span className="text-[10px] font-mono bg-[#E5A93C]/10 text-[#E5A93C] px-2 py-0.5 rounded font-bold uppercase tracking-wider">LỰA CHỌN B: GHÉP ID BẢNG TÍNH CÓ SẴN</span>
                <form onSubmit={handleSaveSpreadsheetId} className="space-y-3 text-left">
                  <input
                    type="text"
                    required
                    placeholder="Dán ID Google Sheet của bạn vào đây..."
                    value={spreadsheetIdInput}
                    onChange={(e) => setSpreadsheetIdInput(e.target.value)}
                    className="w-full bg-black border border-white/5 focus:border-[#E5A93C]/30 focus:ring-1 focus:ring-[#E5A93C] px-3.5 py-2.5 text-xs text-white rounded-xl focus:outline-none font-mono"
                  />
                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider border border-white/10 rounded-xl transition-all cursor-pointer"
                  >
                    KẾT NỐI BẢNG TÍNH
                  </button>
                </form>
              </div>
            </div>

            {/* Print Connected Sheet URL */}
            {spreadsheetId && (
              <div className="p-4 bg-cyber-cyan/5 border border-cyber-cyan/15 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-inter text-xs text-left">
                <div className="space-y-0.5">
                  <span className="text-gray-500 block text-[9px] uppercase font-bold tracking-widest font-mono">BẢNG TÍNH HIỆN TẠI ĐANG KẾT NỐI</span>
                  <strong className="text-white font-mono break-all font-medium text-[11px]">{spreadsheetId}</strong>
                </div>

                <div className="flex gap-2.5 shrink-0">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(spreadsheetId);
                      triggerNotification("Đã sao chép Spreadsheet ID vào Clipboard!", "success");
                    }}
                    className="p-2 border border-white/5 rounded hover:bg-white/5 text-gray-400 hover:text-white transition-colors"
                    title="Sao chép ID"
                  >
                    <Copy className="w-4 h-4" />
                  </button>

                  <a
                    href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-[#E5A93C]/10 text-cyber-cyan rounded hover:bg-cyber-cyan hover:text-black transition-all flex items-center justify-center border border-[#E5A93C]/20"
                    title="Mở Google Sheet trên tab mới"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Block 3: Perform Core Sync Action */}
          <div className="p-6 bg-[#161622] border border-[#E5A93C]/15 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative overflow-hidden">
            <span className="absolute bottom-0 right-0 w-32 h-32 bg-[#E5A93C]/5 rounded-full blur-2xl" />
            
            <div className="text-left space-y-1 z-10">
              <h4 className="font-plus-jakarta text-sm font-bold text-white tracking-wide uppercase flex items-center gap-2">
                <Sheet className="w-4 h-4 text-cyber-cyan" />
                Bước 3: Thực Hiện Đồng Bộ Record Mới
              </h4>
              <p className="text-xs text-gray-300 font-inter leading-relaxed max-w-lg">
                Đẩy dữ liệu khách hàng mới lưu từ cơ sở dữ liệu Firestore trung tâm vào Google Sheets của bạn. Hãy đảm bảo tài khoản Google kết nối sở hữu quyền cập nhật Spreadsheet trên.
              </p>
            </div>

            <button
              onClick={handleSyncData}
              disabled={needAuth || !spreadsheetId || syncing || unsyncedCount === 0}
              className={`py-4 px-8 rounded-xl font-plus-jakarta font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer grow sm:grow-0 z-10 shrink-0 ${
                needAuth || !spreadsheetId || syncing || unsyncedCount === 0
                  ? "bg-white/5 text-gray-500 cursor-not-allowed border border-white/5"
                  : "bg-gradient-to-r from-anodized-gold to-yellow-600 text-obsidian-black shadow-glow-gold hover:from-white hover:to-white hover:shadow-white/20 active:scale-95 duration-300"
              }`}
            >
              <RefreshCcw className={`w-4 h-4 shrink-0 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "ĐANG ĐỒNG BỘ..." : "ĐỒNG BỘ LÊN SHEET →"}
            </button>
          </div>

          {/* List of local registrations */}
          <div className="space-y-3 text-left">
            <div className="flex items-center justify-between border-b border-white/5 pb-2">
              <h4 className="font-plus-jakarta text-xs font-bold text-white tracking-widest uppercase">
                DANH SÁCH RECORD KHÁCH HÀNG ({registrations.length})
              </h4>
              <button
                onClick={handleClearLocalData}
                className="text-[10px] font-mono text-red-400 hover:text-red-300 uppercase transition-all bg-red-400/5 hover:bg-red-400/10 px-2 py-0.5 rounded border border-red-400/10 cursor-pointer"
              >
                XÓA TẤT CẢ DỮ LIỆU LOCAL
              </button>
            </div>

            {registrations.length === 0 ? (
              <div className="py-12 text-center rounded-2xl bg-white/5 border border-dashed border-white/10 text-gray-500 font-inter text-xs">
                {needAuth 
                  ? "Vui lòng 'Kết nối Google' ở Bước 1 để tải toàn bộ danh sách khách hàng từ cơ sở dữ liệu Ads Cloud."
                  : "Chưa ghi nhận bất kỳ lượt đăng ký khách hàng nào từ trình duyệt này hoặc từ Firestore database."}
              </div>
            ) : (
              <div className="border border-white/5 rounded-xl overflow-hidden bg-obsidian-black/50 divide-y divide-white/5">
                {registrations.map((reg) => (
                  <div key={reg.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs font-inter hover:bg-white/[0.02] transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <strong className="text-white text-sm font-medium">{reg.fullname}</strong>
                        <span className={`px-2 py-0.5 rounded font-mono text-[8px] font-bold uppercase ${
                          reg.type === "Workshop" 
                            ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" 
                            : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        }`}>
                          {reg.type === "Workshop" ? "S5 Workshop" : "S6 Showroom"}
                        </span>
                        <span className="font-mono text-gray-500 text-[10px] bg-black/40 px-1.5 py-0.5 rounded border border-white/5">{reg.id}</span>
                      </div>
                      
                      <div className="flex items-center gap-x-4 gap-y-1 text-gray-400 flex-wrap text-[11px]">
                        <span>📞 {reg.phone}</span>
                        <span>✉️ {reg.email}</span>
                        {reg.socialLink && <span className="truncate max-w-xs block">🔗 {reg.socialLink}</span>}
                      </div>

                      <div className="text-[11px] text-gray-400">
                        ✨ Quan tâm: <span className="text-white font-medium">{reg.detail}</span>
                      </div>
                    </div>

                    <div className="flex items-center md:items-end flex-row md:flex-col justify-between md:justify-center gap-1.5 shrink-0 text-right">
                      <span className="text-[9px] font-mono text-gray-600 block">{reg.createdAt}</span>
                      <span className={`px-2 py-0.5 rounded font-mono text-[9px] font-bold block ${
                        reg.synced 
                          ? "bg-green-500/10 text-green-400 border border-green-500/20" 
                          : "bg-[#E5A93C]/10 text-[#E5A93C] border border-[#E5A93C]/20"
                      }`}>
                        {reg.synced ? "ĐÃ LÊN SHEET" : "PENDING SYNC"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Footer-gate info */}
        <div className="p-4 border-t border-white/5 bg-[#0A0A0E] text-center text-[10px] font-mono text-slate-500">
          <span>SỬ DỤNG GOOGLE SHEETS API V4 • PHÁT TRIỂN BỞI SENIOR INTEGRATION ENGINEER</span>
        </div>

      </motion.div>
    </div>
  );
}
