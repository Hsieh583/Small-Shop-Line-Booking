# LINE 美業預約系統｜原始需求規格（Requirements）

本文件記錄專案的原始需求規格，作為開發的參考基準。

---

## 1. 專案概述（Project Overview）

本專案旨在為美業（美甲、美睫、美容等）建立一套低成本、高效率的預約管理系統。系統需整合 LINE 官方帳號（Official Account）與 Google 生態系，實現客戶端自助預約、管理端行事曆管理及自動化通知推播功能。

## 2. 技術架構（Tech Stack）

為了模擬影片中的「Google 高效管理」並保持開發彈性，採用以下架構：

### 前端（Client Side）

**客戶端：**
- LINE LIFF (LINE Front-end Framework) 嵌入 HTML5 表單
- 用於獲取 UserID 並提供良好的 UI 體驗

**管理端：**
- Google Apps Script 部署的 Web App (簡易後台 Dashboard)
- 或 Google Calendar 整合

### 後端（Backend）

- **Google Apps Script (GAS)**
- 負責處理 API 請求、商業邏輯與 LINE Webhook

### 資料庫（Database）

- **Google Sheets**
- 作為關聯式資料庫使用，儲存預約、客戶與服務資料

### 通訊介面

- **LINE Messaging API**
- Push Message, Reply Message, Flex Message

## 3. 功能需求（Functional Requirements）

### 3.1 客戶端功能（LINE LIFF）

#### 預約表單

**自動抓取：**
- LINE UserID
- DisplayName

**輸入欄位：**
- 姓名
- 電話
- 預約日期（Date Picker）
- 預約時間（Time Picker，需支援非固定間隔，如 11:13）
- 服務項目（下拉選單）
- 備註

**驗證：**
- 必填欄位檢查

#### 送出預約

**流程：**
1. 資料寫入 Google Sheets 的 Bookings 工作表
2. 狀態預設為 Pending（待確認）
3. 顯示「預約申請已送出，等待設計師確認」的成功頁面

### 3.2 管理端功能（Web Dashboard / Admin）

#### 預約總覽

**功能：**
- 讀取 Google Sheets Bookings 資料
- 以清單或簡易行事曆方式顯示 Pending 狀態的訂單

#### 審核流程

**批准（Approve）：**
- 點擊後，更新 Sheet 狀態為 Confirmed
- 觸發 LINE Push API 發送「預約成功通知」給客戶

**拒絕/取消（Reject）：**
- 更新狀態為 Cancelled
- 發送通知

#### 時間變更（Reschedule）

**功能：**
- 管理員可手動修改預約時間
- 修改後觸發「預約變更通知」給客戶

#### Google Calendar 同步（選用功能）

**觸發條件：**
- 當狀態變更為 Confirmed 時
- 自動將行程寫入指定的 Google Calendar ID

### 3.3 自動化通知系統（LINE Messaging API）

**設計原則：**
- 所有通知需使用 Flex Message 以呈現專業質感（參考影片中的卡片樣式）

#### 預約確認通知

**內容包含：**
- 預約人
- 時間
- 項目
- 地點
- 確認按鈕

#### 變更時間通知

**顯示：**
- 原定時間
- 新時間
- 對比呈現

#### 預約提醒（Cron Job）

**設定：**
- GAS 設定 Time-driven Trigger（例如每天早上 9:00 執行）
- 掃描 Sheet 中「明日」的預約
- 發送提醒訊息：「提醒您，明天 XX:XX 有預約喔！」

## 4. 資料庫設計（Google Sheets Schema）

請建立一個 Google Sheet，並包含以下分頁（Tabs）：

### Tab 1: Bookings（預約資料表）

| 欄位 | 說明 | 範例 |
|------|------|------|
| ID | UUID | uuid |
| UserID | LINE User ID | U123... |
| Name | 姓名 | 王小美 |
| Phone | 電話 | 0912... |
| Date | 日期 | 2025-12-12 |
| Time | 時間 | 14:30 |
| Service | 服務項目 | 光療指甲 |
| Status | 狀態 | Pending |
| CreatedAt | 建立時間 | Timestamp |
| Note | 備註 | ... |

**Status Enum：**
- Pending（待審核）
- Confirmed（已確認）
- Completed（已完成）
- Cancelled（已取消）

### Tab 2: Services（服務項目表 - 供選單使用）

| ID | ServiceName | Duration (mins) | Price |
|----|-------------|-----------------|-------|
| 1  | 基礎保養     | 60              | 1000  |
| 2  | 光療指甲     | 120             | 1800  |

### Tab 3: Users（客戶資料表 - 供 CRM 使用）

| UserID | DisplayName | Phone | LastVisit | TotalVisits |
|--------|-------------|-------|-----------|-------------|
| U123... | Mimi       | 0912... | 2025-10-01 | 5        |

## 5. 系統流程圖（Logic Flow）

### 流程一：用戶預約

```
用戶填單 
  → LIFF (POST) 
  → GAS (doPost) 
  → 寫入 Bookings Sheet 
  → 回傳成功訊息
```

### 流程二：管理員審核

```
管理員審核 
  → 打開 Admin Web App 
  → 讀取 Sheet 
  → 點擊「批准」 
  → GAS 更新 Sheet 狀態 
  → GAS 呼叫 LINE Messaging API 
  → 用戶收到確認卡片
```

### 流程三：每日提醒

```
每日排程 
  → GAS Trigger 
  → 篩選 Sheet 明日訂單 
  → GAS 呼叫 LINE Messaging API 
  → 用戶收到提醒
```

## 6. 開發環境變數（Environment Variables）

| 變數名稱 | 說明 | 來源 |
|----------|------|------|
| CHANNEL_ACCESS_TOKEN | LINE Channel Access Token | LINE Developers 提供 |
| SHEET_ID | Google Sheet 的 ID | Google Sheets URL |
| LIFF_ID | LINE LIFF App ID | LINE Developers Console |
| ADMIN_CALENDAR_ID | Google Calendar ID（選用） | Google Calendar Settings |

## 7. 交付項目（Deliverables）

### 程式檔案

- **Code.gs**
  - `doGet()` - Serve HTML
  - `doPost()` - Handle API
  - `syncToCalendar()` - 同步行事曆
  - `pushLineMessage()` - 發送 LINE 訊息
  - `checkReminders()` - 每日提醒檢查
  
- **index.html**
  - 用於 LIFF 的預約表單前端代碼（含 CSS/JS）
  
- **admin.html**
  - 管理員後台介面

- **appsscript.json**
  - Google Apps Script 設定檔

### 文件

- README.md - 專案總覽
- QUICKSTART.md - 快速入門指南
- SETUP.md - 完整設定指南
- DEPLOYMENT.md - 部署說明
- SCHEMA.md - 資料庫結構
- USAGE.md - 使用指南與範例
- ARCHITECTURE.md - 系統架構
- REQUIREMENTS.md - 本文件（需求規格）

---

**需求版本**：1.0.0  
**最後更新**：2025 年 12 月 20 日
