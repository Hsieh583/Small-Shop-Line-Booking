# Google Apps Script 部署指南（DEPLOYMENT）

本指南提供將 LINE 美業預約系統部署到 Google Apps Script 的詳細步驟。

## 事前準備（Prerequisites）

- Google 帳號
- LINE Developers 帳號（已建立 Messaging API Channel 與 LIFF App）
- 依 SCHEMA.md 建立完成的 Google 試算表

## 部署方式（Deployment Methods）

有兩種部署方式：

1. **手動部署**（新手建議）
2. **使用 clasp 自動化部署**（給開發者）

---

## 方法一：手動部署（Manual）

### Step 1：建立 Apps Script 專案

1. 前往 [Google Apps Script](https://script.google.com/)
2. 點選 **「New project」**
3. 點選上方「Untitled project」重新命名（例如："LINE Beauty Booking System"）

### Step 2：加入主要程式檔

1. 編輯器預設會有 `Code.gs`
2. 刪除預設內容
3. 開啟此專案中的 `Code.gs`
4. 複製全部內容
5. 貼到 Apps Script 編輯器

### Step 3：加入 HTML 檔案

#### 新增 index.html（顧客預約表單）

1. 在左側「Files」旁點 **「+」**
2. 選 **「HTML」**
3. 命名為：`index`
4. 開啟此專案中的 `index.html`
5. 複製全部內容
6. 貼到 Apps Script 的 HTML 檔中
7. **儲存**（Ctrl+S 或 Cmd+S）

#### 新增 admin.html（管理後台）

1. 再次點 **「+」**
2. 選 **「HTML」**
3. 命名為：`admin`
4. 開啟 `admin.html`
5. 複製全部內容
6. 貼到 Apps Script 的 HTML 檔中
7. **儲存**

### Step 4：加入 appsscript.json 設定

1. 點左側齒輪（⚙️）進入 Project Settings
2. 勾選：**「Show 'appsscript.json' manifest file in editor」**
3. 回到編輯器（左側點 **"<>"**）
4. 檔案列表應可看到 `appsscript.json`
5. 點開後
6. 將內容以本專案的 `appsscript.json` 覆蓋
7. **儲存**

### Step 5：設定 Script Properties（腳本屬性）

1. 點齒輪（⚙️）進入 **Project Settings**
2. 捲到 **Script Properties**
3. 點 **「Add script property」**
4. 依序新增下列屬性：

| Property | Value | 如何取得 |
|----------|-------|----------|
| `CHANNEL_ACCESS_TOKEN` | 你的 LINE Channel Access Token | LINE Developers Console ＞ Channel ＞ Messaging API ＞ Channel access token |
| `SHEET_ID` | 你的 Google 試算表 ID | 從試算表網址 `https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit` 取得 |
| `LIFF_ID` | 你的 LIFF ID | LINE Developers Console ＞ Channel ＞ LIFF ＞ LIFF ID |
| `ADMIN_CALENDAR_ID` | 你的 Google 行事曆 ID（選用） | Google Calendar ＞ Settings ＞ Calendar settings ＞ Calendar ID |

**重要**：新增完畢請點 **「Save script properties」**。

### Step 6：測試腳本

部署前請先測試：

1. 在上方函式選單選 `doGet`
2. 點 **Run**（▶️）
3. 第一次會要求授權：
   - 點 **「Review Permissions」**
   - 選你的 Google 帳號
   - 點 **「Advanced」** → **「Go to [Your Project Name] (unsafe)」**
   - 點 **「Allow」**
4. 完成授權後，於下方 **Execution log** 檢視結果（應看到 Execution completed 類訊息）

### Step 7：部署成 Web App

1. 點 **「Deploy」** ＞ **「New deployment」**
2. 於 Select type 旁點 **齒輪（⚙️）**
3. 選 **「Web app」**
4. 設定：
   - **Description**：填寫描述（如：Production v1）
   - **Execute as**：選 **「Me（你的信箱）」**
   - **Who has access**：選 **「Anyone」**
     - LIFF 與外部存取需要此設定
     - 實際可用者仍以 LINE 使用者為主
5. 點 **「Deploy」**
6. 複製 **Web App URL**（例如：`https://script.google.com/macros/s/[DEPLOYMENT_ID]/exec`）
7. 保存此網址供後續 LINE 設定

### Step 8：更新 LINE 設定

#### 設定 LIFF Endpoint URL

1. 前往 [LINE Developers Console](https://developers.line.biz/)
2. 選擇你的 Channel
3. 進入 **LIFF** 頁籤
4. 在 LIFF App 上點 **Edit**
5. 將 **Endpoint URL** 設為：`[YOUR_WEB_APP_URL]?page=index`
   - `[YOUR_WEB_APP_URL]` 即前一步的網址
   - 例如：`https://script.google.com/macros/s/ABC123/exec?page=index`
6. 點 **Update**

#### 設定 Webhook（選用）

1. 前往 **Messaging API** 頁籤
2. 在 **Webhook settings** 點 **Edit**
3. 將 **Webhook URL** 設為：`[YOUR_WEB_APP_URL]`
4. 開啟 **「Use webhook」**
5. 點 **Update**
6. 點 **Verify** 測試 Webhook

### Step 9：驗證部署結果

#### 測試顧客預約表單

1. 於 LINE Developers Console ＞ LIFF 頁籤取得 LIFF URL
   - 格式：`https://liff.line.me/[LIFF_ID]`
2. 用手機在 LINE App 中開啟
3. 填寫並送出測試預約
4. 在 Google 試算表 Bookings 分頁應出現新列

#### 測試管理後台

1. 用瀏覽器開啟：`[YOUR_WEB_APP_URL]?page=admin`
2. 應可看到剛剛的測試預約
3. 嘗試批准或拒絕
4. 檢查試算表狀態是否更新

---

## 方法二：使用 clasp 自動化部署

### clasp 需求

- 已安裝 Node.js（v12 以上）
- 已安裝 npm 或 yarn

### Step 1：安裝 clasp

```bash
npm install -g @google/clasp
```

### Step 2：登入 Google 帳號

```bash
clasp login
```

會開啟瀏覽器進行登入並授權。

### Step 3：下載此專案

```bash
git clone https://github.com/Hsieh583/Small-Shop-Line-Booking.git
cd Small-Shop-Line-Booking
```

### Step 4：建立 Apps Script 專案連結

```bash
clasp create --title "LINE Beauty Booking System" --type webapp
```

會產生 `.clasp.json` 以儲存專案資訊。

### Step 5：推送程式碼至 Apps Script

```bash
clasp push
```

會上傳 `.gs`、`.html` 與 `appsscript.json` 檔案到 Apps Script。

### Step 6：設定 Script Properties

clasp 無法直接設定 Script Properties，請：

1. 於瀏覽器開啟專案：
   ```bash
   clasp open
   ```
2. 依「方法一」步驟 5–9 完成設定

### Step 7：部署

```bash
clasp deploy --description "Production v1"
```

將建立新部署並回傳部署 ID。

### Step 8：取得 Web App URL

```bash
clasp deployments
```

會列出所有部署與其 URL。

---

## 部署後設定（Post-Deployment）

### 建立提醒的時間驅動觸發器

1. 在 Apps Script 左側點時鐘（⏰）
2. 點 **「Add Trigger」**
3. 設定：
   - Function：`checkReminders`
   - Event source：**「Time-driven」**
   - Type：**「Day timer」**
   - Time of day：**「9am to 10am」**（可自訂）
4. 點 **「Save」**

### 設定 Google 行事曆（選用）

若要同步預約至 Google Calendar：

1. 取得 Calendar ID：
   - 開啟 Google Calendar
   - 點齒輪進入設定
   - 選擇欲使用的行事曆
   - 捲至「Integrate calendar」
   - 複製 **Calendar ID**
2. 將其填入 Script Properties 的 `ADMIN_CALENDAR_ID`

---

## 更新部署（Updating the Deployment）

### 手動更新

1. 在 Apps Script 編輯器修改程式
2. 點 **「Deploy」** ＞ **「Manage deployments」**
3. 在現行部署旁點鉛筆（✏️）
4. 於 **Version** 下拉選 **「New version」**
5. 填寫變更說明
6. 點 **「Deploy」**

**注意**：Web App URL 會維持不變，無須重新設定 LINE。

### 使用 clasp 更新

1. 在本機修改檔案
2. 推送更新：
   ```bash
   clasp push
   ```
3. 建立新部署：
   ```bash
   clasp deploy --description "Version 2 - Added new features"
   ```

---

## Troubleshooting（故障排除）

### 錯誤："Authorization required"

解法：於 Apps Script 編輯器任意執行一次函式以完成授權。

### 錯誤："Cannot find function doGet"

解法：確認 `Code.gs` 已正確儲存完整程式碼。

### 錯誤："Access denied"

解法： 
1. 確認「Who has access」為「Anyone」
2. 確認已完成授權
3. 嘗試用無痕／私密視窗存取

### 錯誤："Script properties not found"

解法： 
1. 確認四個必要屬性皆已設定
2. 屬性名稱需完全相符（區分大小寫）
3. 值內不可有多餘空白

### LIFF 錯誤："LIFF initialization failed"

解法：
1. 檢查 Script Properties 的 LIFF_ID 是否正確
2. 確認 LIFF Endpoint URL 設定正確
3. 務必於 LINE App 內開啟 LIFF URL（非一般瀏覽器）

### Webhook 驗證失敗

解法：
1. 檢查 Web App URL 是否正確
2. 確認「Execute as」為「Me」、「Who has access」為「Anyone」
3. 部署後稍等數分鐘再試

---

## Best Practices（最佳實務）

### 版本管理

1. 使用具描述性的部署說明
2. 維護更新記錄（changelog）
3. 正式上線前先在測試環境驗證

### 安全性

1. 切勿將 Script Properties 值提交到 Git
2. 區分開發／正式部署版本
3. 定期輪替 LINE Channel Access Token

### 效能

1. 盡量避免在 doGet() 同步呼叫外部 API
2. 快取常用資料
3. 封存舊預約以維持試算表規模

### 監控

1. 定期查看 Apps Script 執行紀錄：
   - 左側 **Executions（⏱️）**
2. 啟用錯誤通知：
   - Project Settings ＞ Enable error notifications

---

## 延伸資源（Resources）

- [Google Apps Script Documentation](https://developers.google.com/apps-script)
- [clasp Documentation](https://github.com/google/clasp)
- [LINE Developers Documentation](https://developers.line.biz/)
- [LIFF Documentation](https://developers.line.biz/en/docs/liff/)

---

## Support（支援）

若遇到問題：

1. 檢查 Apps Script 執行紀錄
2. 透過瀏覽器主控台（F12）查看錯誤
3. 驗證所有設定值是否正確
4. 確認 Google 試算表結構無誤
5. 分別測試表單、後台與 LINE 通知
