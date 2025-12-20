# LINE 美業預約系統安裝設定指南（SETUP）

本文件提供逐步說明，協助你完成 LINE 美業預約系統的安裝與部署。

## 事前準備（Prerequisites）

1. **Google 帳號**：用於 Google Apps Script 與 Google 試算表
2. **LINE Developers 帳號**：用於 Messaging API 與 LIFF
3. **LINE 官方帳號**：用於向顧客發送訊息

## 步驟一：建立 Google 試算表資料庫

1. 前往 [Google Sheets](https://sheets.google.com) 建立新試算表
2. 建議命名為「Beauty Booking System Database」（名稱可自訂）
3. 建立三個分頁（Tabs），結構如下：

### 分頁 1：Bookings（預約紀錄）
第一列建立以下欄位：
- ID
- UserID
- Name
- Phone
- Date
- Time
- Service
- Status
- CreatedAt
- Note

### 分頁 2：Services（服務項目）
第一列建立以下欄位：
- ID
- ServiceName
- Duration (mins)
- Price

加入範例資料（自第二列開始）：
| ID | ServiceName | Duration (mins) | Price |
|----|-------------|-----------------|-------|
| 1  | 基礎保養     | 60              | 1000  |
| 2  | 光療指甲     | 120             | 1800  |
| 3  | 美睫服務     | 90              | 1500  |

### 分頁 3：Users（顧客資料）
第一列建立以下欄位：
- UserID
- DisplayName
- Phone
- LastVisit
- TotalVisits

4. **重要**：複製網址中的試算表 ID
   - URL 格式：`https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit`
   - 請將此 ID 保存，稍後會用到

## 步驟二：設定 LINE Developers

### 2.1 建立 Provider 與 Channel

1. 前往 [LINE Developers Console](https://developers.line.biz/)
2. 以你的 LINE 帳號登入
3. 建立新的 Provider（或選既有的）
4. 建立新的「Messaging API」Channel
5. 填寫必要資訊：
   - Channel name：你的店名
   - Channel description：Beauty booking system
   - Category：選擇合適分類

### 2.2 取得 Channel Access Token

1. 進入 Channel 的「Messaging API」頁面
2. 往下找到「Channel access token」
3. 點擊「Issue」產生長效 Token
4. **重要**：複製並妥善保存此 Token

### 2.3 Webhook 設定（部署完成後再設定）

1. 於「Messaging API」頁面找到「Webhook settings」區塊
2. 先保持此頁開啟，等部署完成後回來設定

## 步驟三：建立 LIFF App

1. 在 LINE Channel 設定中，前往「LIFF」頁籤
2. 點選「Add」新增一個 LIFF App
3. 設定 LIFF：
   - Name：「線上預約」（名稱可自訂）
   - Size：Full
   - Endpoint URL：部署完成後再填入
   - Scope：勾選 `profile` 與 `openid`
4. 點選「Add」
5. **重要**：複製 LIFF ID（格式：`{LIFF_ID}`）

## 步驟四：部署 Google Apps Script

### 4.1 建立 Apps Script 專案

1. 前往 [Google Apps Script](https://script.google.com/)
2. 點選「New project」
3. 為專案命名（例如：「Beauty Booking Backend」）

### 4.2 加入程式碼檔案

1. 在編輯器中，預設會有 `Code.gs`
2. 刪除預設內容，貼上專案中的 `Code.gs` 內容
3. 新增 HTML 檔案：
   - 點選左側「Files」旁的「+」
   - 選擇「HTML」
   - 命名為 `index`
   - 貼上 `index.html` 的內容
   - 重複上述步驟建立 `admin`（貼上 `admin.html` 的內容）

### 4.3 設定 Script Properties（腳本屬性）

1. 在 Apps Script 編輯器左側，點擊齒輪（⚙️）開啟「Project Settings」
2. 滑到下方的「Script Properties」
3. 點擊「Add script property」，新增以下屬性：

| Property | Value |
|----------|-------|
| CHANNEL_ACCESS_TOKEN | 於步驟 2.2 取得的 LINE Channel Access Token |
| SHEET_ID | 於步驟一取得的 Google 試算表 ID |
| LIFF_ID | 於步驟三取得的 LIFF ID |
| ADMIN_CALENDAR_ID | （選用）用於同步的 Google Calendar ID |

取得 Google Calendar ID 的方式：
- 前往 Google 行事曆
- 點選欲使用的行事曆設定
- 向下找到「行事曆 ID」（格式：`xxx@group.calendar.google.com`）

### 4.4 以 Web App 方式部署

1. 點選「Deploy」＞「New deployment」
2. 點齒輪選擇「Web app」
3. 設定部署：
   - Description：「Production deployment」（或任意描述）
   - Execute as：「Me」
   - Who has access：「Anyone」（LIFF 與外部存取需要）
4. 點選「Deploy」
5. 依提示授權
6. **重要**：複製 Web App URL（格式：`https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec`）

## 步驟五：完成 LINE 端設定

### 5.1 更新 LIFF Endpoint URL

1. 回到 LINE Developers Console ＞ 你的 Channel ＞ LIFF 頁籤
2. 編輯你的 LIFF App
3. 將 Endpoint URL 設為：`{WEB_APP_URL}?page=index`
   - `{WEB_APP_URL}` 請替換為步驟 4.4 的 Web App URL
4. 儲存

### 5.2 設定 Webhook（選用，供未來擴充）

1. 前往 Channel 的「Messaging API」頁籤
2. 找到「Webhook settings」
3. 將 Webhook URL 設為你的 Web App URL
4. 開啟「Use webhook」
5. 點選 Verify（應顯示成功）

## 步驟六：設定自動提醒（選用）

若要自動發送「明日預約提醒」：

1. 在 Apps Script 左側點時鐘（⏰）開啟「Triggers」
2. 點「Add Trigger」
3. 設定如下：
   - Choose function：`checkReminders`
   - Choose event source：「Time-driven」
   - Select type：「Day timer」
   - Select time of day：「9am to 10am」（或自行調整）
4. 儲存

## 步驟七：存取你的應用

### 客戶預約表單（LIFF）
- URL：透過 LINE 開啟 LIFF App
- 可在 LINE 官方帳號中提供 LIFF 連結給顧客

取得 LIFF URL 的方式：
1. 前往 LINE Developers Console ＞ 你的 Channel ＞ LIFF 頁籤
2. 複製 LIFF URL（格式：`https://liff.line.me/{LIFF_ID}`）

### 管理後台
- URL：`{WEB_APP_URL}?page=admin`
- `{WEB_APP_URL}` 為步驟 4.4 的 Web App URL
- 建議加入書籤方便使用

## 系統測試

### 測試預約流程

1. 在 LINE App 內開啟 LIFF URL
2. 填寫預約表單
3. 送出預約
4. 在 Google 試算表的「Bookings」分頁查看是否新增
5. 開啟管理後台
6. 嘗試批准或拒絕
7. 確認是否有發送 LINE 通知（需已設定 Channel Access Token）

### 測試後台功能

1. 開啟管理後台
2. 以狀態篩選預約
3. 嘗試批准一筆待審預約
4. 嘗試變更預約時間
5. 回到試算表確認資料已更新

## 故障排除（Troubleshooting）

### 問題："Script function not found: doGet"
- 解法：請確保所有檔案內容已儲存於 Apps Script 編輯器

### 問題："Authorization required"
- 解法：於編輯器任意執行一次函式以完成授權

### 問題："Cannot read property of undefined"
- 解法：檢查 Script Properties 是否皆已正確設定

### 問題：未發送 LINE 通知
- 解法： 
  1. 確認 Channel Access Token 是否正確
  2. 查看 Apps Script 執行紀錄（View ＞ Executions）
  3. 確認 UserID 有成功取得

### 問題：LIFF 初始化失敗
- 解法：
  1. 檢查 Script Properties 中的 LIFF_ID 是否正確
  2. 確認 LIFF Endpoint URL 是否正確
  3. LIFF App 與 Messaging API 是否同一個 Channel

## 安全性注意事項（Security）

1. **Script Properties**：切勿將屬性值提交到版本控制
2. **存取控制**：正式環境建議為管理後台加入驗證
3. **資料隱私**：遵循個資與資料保護規範
4. **Token 安全**：妥善保管 Channel Access Token

## 維運（Maintenance）

### 更新程式碼

1. 在 Apps Script 編輯器內修改程式
2. 點選「Deploy」＞「Manage deployments」
3. 點選鉛筆圖示編輯目前部署
4. 選擇「New version」
5. 點擊「Deploy」

### 備份資料

1. 定期匯出 Google 試算表
2. 檔案 ＞ 下載 ＞ CSV 或 Excel
3. 安全保存備份

### 監控

1. 定期檢視 Apps Script 執行紀錄
2. 留意試算表資料完整性
3. 不定期測試 LIFF 與管理後台

## 支援（Support）

若遇到問題，請參考：
1. Google Apps Script 文件：https://developers.google.com/apps-script
2. LINE Developers 文件：https://developers.line.biz/
3. Apps Script 執行紀錄細節（Errors/Logs）

## 下一步（Next Steps）

安裝完成後，可考慮：
1. 調整 UI/UX 以符合品牌
2. 增加更多服務項目
3. 建立顧客歷史紀錄機制
4. 串接金流付款
5. 建立報表與分析
