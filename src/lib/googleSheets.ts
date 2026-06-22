/**
 * Google Sheets API Integration utilities.
 */

export interface SheetRowData {
  id: string;
  type: string;
  fullname: string;
  phone: string;
  email: string;
  detail: string;
  socialLink: string;
  createdAt: string;
}

/**
 * Create a new spreadsheet with default 'Registrations' sheet and headers in user's Google Drive.
 */
export async function createSpreadsheet(accessToken: string, title: string): Promise<string> {
  const response = await fetch("https://sheets.googleapis.com/v4/spreadsheets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      properties: {
        title: title || "DJI Saigon Centre Grand Opening Registrations 2026",
      },
      sheets: [
        {
          properties: {
            title: "Registrations",
            gridProperties: {
              rowCount: 1000,
              columnCount: 9,
            },
          },
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Failed to create spreadsheet:", errorData);
    throw new Error(`Google Sheets API Error: ${response.statusText} (${response.status})`);
  }

  const result = await response.json();
  const spreadsheetId = result.spreadsheetId;

  if (!spreadsheetId) {
    throw new Error("Spreadsheet created but no Spreadsheet ID returned.");
  }

  // Pre-populate headers
  await writeHeaders(accessToken, spreadsheetId);

  return spreadsheetId;
}

/**
 * Write header row to newly created Google Sheet.
 */
async function writeHeaders(accessToken: string, spreadsheetId: string): Promise<void> {
  const headers = [
    "Mã Pass/Check-in",
    "Phân loại",
    "Họ & Tên",
    "Số điện thoại",
    "Email",
    "Lớp đăng ký / Thiết bị quan tâm",
    "Link cá nhân / Kênh truyền thông",
    "Thời gian tạo",
    "Thời điểm đồng bộ Sheets"
  ];

  const range = "Registrations!A1:I1";
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;

  const response = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      range,
      majorDimension: "ROWS",
      values: [headers],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    console.warn("Failed to write sheet headers:", errText);
  }
}

/**
 * Append registration rows to an existing Google Spreadsheet.
 */
export async function appendRegistrations(
  accessToken: string,
  spreadsheetId: string,
  rows: SheetRowData[]
): Promise<boolean> {
  if (!rows || rows.length === 0) return true;

  const currentSyncTime = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

  const valuesPayload = rows.map((row) => [
    row.id,
    row.type,
    row.fullname,
    row.phone,
    row.email,
    row.detail,
    row.socialLink || "N/A",
    row.createdAt,
    currentSyncTime,
  ]);

  const range = "Registrations!A1";
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      range,
      majorDimension: "ROWS",
      values: valuesPayload,
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Failed to append row entries:", errorData);
    throw new Error(`Google Sheets Append Error: ${response.statusText} (${response.status})`);
  }

  return true;
}
