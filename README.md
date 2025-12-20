# Small-Shop-Line-Booking

專案名稱：LINE 美業預約與自動化管理系統 (Beauty Booking System via LINE & Google)

## ✅ Implementation Status: COMPLETE

This project has been fully implemented according to the specifications below. All code is ready for deployment.

## 📚 Documentation

- **[🚀 QUICKSTART.md](QUICKSTART.md)** - Get started in 30 minutes
- **[📖 SETUP.md](SETUP.md)** - Complete setup guide
- **[🚢 DEPLOYMENT.md](DEPLOYMENT.md)** - Deployment instructions
- **[💾 SCHEMA.md](SCHEMA.md)** - Database schema
- **[📘 USAGE.md](USAGE.md)** - Usage guide with examples

## 📦 Deliverables

All deliverables specified in section 7 have been completed:

- ✅ **Code.gs** - Complete backend with all required functions
- ✅ **index.html** - Customer booking form with LIFF integration
- ✅ **admin.html** - Admin dashboard for booking management
- ✅ **appsscript.json** - Google Apps Script configuration
- ✅ Complete documentation suite

---
1. 專案概述
本專案旨在為美業（美甲、美睫、美容等）建立一套低成本、高效率的預約管理系統。系統需整合 LINE 官方帳號（Official Account）與 Google 生態系，實現客戶端自助預約、管理端行事曆管理及自動化通知推播功能。
2. 技術架構 (Tech Stack)
為了模擬影片中的「Google 高效管理」並保持開發彈性，採用以下架構：
前端 (Client Side):
客戶端: LINE LIFF (LINE Front-end Framework) 嵌入 HTML5 表單，用於獲取 UserID 並提供良好的 UI 體驗。
管理端: Google Apps Script 部署的 Web App (簡易後台 Dashboard) 或 Google Calendar 整合。
後端 (Backend): Google Apps Script (GAS)。負責處理 API 請求、商業邏輯與 LINE Webhook。
資料庫 (Database): Google Sheets。作為關聯式資料庫使用，儲存預約、客戶與服務資料。
通訊介面: LINE Messaging API (Push Message, Reply Message, Flex Message)。
3. 功能需求 (Functional Requirements)
3.1 客戶端功能 (LINE LIFF)
預約表單:
自動抓取 LINE UserID 與 DisplayName。
欄位：姓名、電話、預約日期 (Date Picker)、預約時間 (Time Picker, 需支援非固定間隔，如 11:13)、服務項目 (下拉選單)、備註。
驗證：必填欄位檢查。
送出預約:
資料寫入 Google Sheets 的 Bookings 工作表。
狀態預設為 Pending (待確認)。
顯示「預約申請已送出，等待設計師確認」的成功頁面。
3.2 管理端功能 (Web Dashboard / Admin)
預約總覽:
讀取 Google Sheets Bookings 資料。
以清單或簡易行事曆方式顯示 Pending 狀態的訂單。
審核流程:
批准 (Approve): 點擊後，更新 Sheet 狀態為 Confirmed，並觸發 LINE Push API 發送「預約成功通知」給客戶。
拒絕/取消 (Reject): 更新狀態為 Cancelled，發送通知。
時間變更 (Reschedule):
管理員可手動修改預約時間。
修改後觸發「預約變更通知」給客戶。
Google Calendar 同步 (選用功能):
當狀態變更為 Confirmed 時，自動將行程寫入指定的 Google Calendar ID。
3.3 自動化通知系統 (LINE Messaging API)
所有通知需使用 Flex Message 以呈現專業質感（參考影片中的卡片樣式）。
預約確認通知: 包含預約人、時間、項目、地點、確認按鈕。
變更時間通知: 顯示 原定時間 與 新時間 的對比。
預約提醒 (Cron Job):
GAS 設定 Time-driven Trigger (例如每天早上 9:00 執行)。
掃描 Sheet 中 明日 的預約。
發送提醒訊息：「提醒您，明天 XX:XX 有預約喔！」。
4. 資料庫設計 (Google Sheets Schema)
請建立一個 Google Sheet，並包含以下分頁（Tabs）：
Tab 1: Bookings (預約資料表)


ID
UserID
Name
Phone
Date
Time
Service
Status
CreatedAt
Note
uuid
U123...
王小美
0912...
2025-12-12
14:30
光療指甲
Pending
Timestamp
...

Status Enum: Pending (待審核), Confirmed (已確認), Completed (已完成), Cancelled (已取消)
Tab 2: Services (服務項目表 - 供選單使用)
ID
ServiceName
Duration (mins)
Price
1
基礎保養
60
1000
2
光療指甲
120
1800

Tab 3: Users (客戶資料表 - 供 CRM 使用)
UserID
DisplayName
Phone
LastVisit
TotalVisits
U123...
Mimi
0912...
2025-10-01
5

5. 系統流程圖 (Logic Flow)
用戶填單 -> LIFF (POST) -> GAS (doPost) -> 寫入 Bookings Sheet -> 回傳成功訊息。
管理員審核 -> 打開 Admin Web App -> 讀取 Sheet -> 點擊「批准」 -> GAS 更新 Sheet 狀態 -> GAS 呼叫 LINE Messaging API -> 用戶收到確認卡片。
每日排程 -> GAS Trigger -> 篩選 Sheet 明日訂單 -> GAS 呼叫 LINE Messaging API -> 用戶收到提醒。
6. 開發環境變數 (Environment Variables)
CHANNEL_ACCESS_TOKEN: LINE Developers 提供。
SHEET_ID: Google Sheet 的 ID。
LIFF_ID: LINE LIFF App ID。
ADMIN_CALENDAR_ID: (選用) 用於同步的 Google Calendar ID。
7. 交付項目
Code.gs: 包含 doGet (Serve HTML), doPost (Handle API), syncToCalendar, pushLineMessage, checkReminders 等函式。
index.html: 用於 LIFF 的預約表單前端代碼 (含 CSS/JS)。
admin.html: 管理員後台介面。
