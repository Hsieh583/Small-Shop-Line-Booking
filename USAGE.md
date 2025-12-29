# LINE 美業預約系統｜使用指南（USAGE）

本文件說明系統在部署完成後的完整使用方式。

## 目錄

- [系統總覽](#system-overview)
- [使用者角色](#user-roles)
- [顧客旅程](#customer-journey)
- [後台操作](#admin-operations)
- [LINE 通知](#line-notifications)
- [自動化功能](#automated-features)
- [建議與最佳實務](#tips-and-best-practices)
- [常見問題 FAQ](#faq)

---

## System Overview

LINE 美業預約系統是一套整合式預約管理解決方案，包含：

- **LINE LIFF**：面向顧客的預約表單介面
- **Google Apps Script**：後端邏輯與 API
- **Google Sheets**：預約、服務與顧客的資料庫
- **LINE Messaging API**：自動通知訊息
- **Google Calendar**（選用）：預約同步

### 核心功能

✅ 透過 LINE 的自助式預約  
✅ 後台儀表板管理預約  
✅ 以 Flex Message 發送自動通知  
✅ 每日提醒系統  
✅ 顧客關係管理（CRM）  
✅ Google 行事曆整合  
✅ 行動裝置友善設計  

---

## User Roles

### 1. 顧客（Customer）
- 透過 LINE 送出預約申請
- 接收預約確認與變更通知
- 自動接收提醒訊息

### 2. 管理者／員工（Admin/Staff）
- 審核與批准預約
- 變更預約時間
- 檢視預約統計
- 管理服務與價格

---

## Customer Journey

### Step 1：開啟預約表單

顧客可透過兩種方式開啟表單：

**方式 A：透過 LINE 官方帳號**
1. 顧客加入你的 LINE 官方帳號
2. 傳訊息或點選 Rich Menu 按鈕
3. LIFF App 自動開啟

**方式 B：直接 LIFF 連結**
1. 分享 LIFF URL：`https://liff.line.me/[YOUR_LIFF_ID]`
2. 顧客於 LINE App 中開啟
3. 載入預約表單

### Step 2：填寫預約表單

表單會自動取得：
- LINE UserID（用於發送通知）
- LINE 顯示名稱（自動填入姓名欄）

顧客需要提供：
- **Name**：姓名（必填）
- **Phone**：電話（格式 0912345678，必填）
- **Date**：日期（不可為過去日期，必填）
- **Time**：時間（支援如 11:13 這類任意分鐘，必填）
- **Service**：服務項目（必填）
- **Note**：備註（選填）

### Step 3：送出預約

1. 點擊「送出預約」
2. 表單會驗證所有必填欄位
3. 資料送至後端
4. 顯示成功提示
5. 約 3 秒後 LIFF 視窗自動關閉

### Step 4：等待審核

- 預約狀態將為「Pending」
- 顧客在表單內收到成功提示
- 等候管理者審核

### Step 5：接收確認

當管理者批准：
- 顧客會在 LINE 收到「預約確認」Flex Message
- 狀態改為「Confirmed」
- 若啟用行事曆同步，會新增行程

---

## Admin Operations

### 存取管理後台

1. 開啟後台網址：`[YOUR_WEB_APP_URL]?page=admin`
2. 建議加入書籤
3. 預設無需登入（正式環境建議加上驗證）

### 儀表板總覽

後台會顯示：

**統計卡片：**
- 待審核（Pending）：待批准的預約數
- 已確認（Confirmed）：已確認的預約數
- 今日預約（Today）：當日預約數
- 總預約數（Total）：累計預約量

**篩選器：**
- 狀態篩選：All／Pending／Confirmed／Completed／Cancelled
- 重新整理按鈕

### 預約管理

#### 1. 批准預約（Approve）

適用於「Pending」狀態：

1. 找到該筆預約
2. 點 **「✓ 批准」**
3. 確認操作
4. 系統將：
   - 更新狀態為「Confirmed」
   - 發送 LINE 確認通知給顧客
   - 同步至 Google Calendar（若已設定）

#### 2. 拒絕預約（Reject）

適用於「Pending」狀態：

1. 找到該筆預約
2. 點 **「✗ 拒絕」**
3. 確認操作
4. 系統將：
   - 更新狀態為「Cancelled」
   - 發送 LINE 取消通知

#### 3. 變更時間（Reschedule）

適用於「Pending」或「Confirmed」：

1. 找到該筆預約
2. 點 **「🔄 變更時間」**
3. 在彈窗中輸入：
   - 新日期
   - 新時間
4. 點 **「確認變更」**
5. 系統將：
   - 更新日期與時間
   - 發送時間變更通知（含原時間與新時間對照）

### 管理服務項目

新增或修改服務：

1. 開啟你的 Google 試算表
2. 前往「Services」分頁
3. 新增或修改資料列：
   - ID：唯一數字
   - ServiceName：顯示名稱
   - Duration (mins)：時長（分鐘）
   - Price：價格（新台幣）
4. 表單會立即反映變更

範例：
```
ID | ServiceName | Duration (mins) | Price
6  | VIP套餐     | 180             | 3500
```

---

## LINE Notifications

所有通知均採 **LINE Flex Messages** 呈現，兼具專業與美觀。

### 1. 預約確認（Approved）

當管理者批准時發送。

**內容：**
- ✅ 標題：「預約確認」
- 顧客姓名
- 日期
- 時間
- 服務項目
- 結語：「期待您的光臨！」

**色彩：**
- 標題：Teal（#27ACB2）
- 內文：白色背景
- 文字：深淺灰階

### 2. 預約已取消（Rejected）

當管理者拒絕時發送。

**內容：**
- ❌ 標題：「預約已取消」
- 日期
- 時間
- 服務項目

**色彩：**
- 標題：Red（#FF6B6B）

### 3. 預約變更（Reschedule）

當管理者變更時間時發送。

**內容：**
- 🔄 標題：「預約變更」
- 原日期與時間（刪除線）
- 新日期與時間（強調）
- 服務項目

**色彩：**
- 標題：Orange（#FFA500）
- 新時間：Teal（強調）

### 4. 預約提醒（Reminder）

預約前一天自動發送。

**內容：**
- ⏰ 標題：「預約提醒」
- 文字：「提醒您，明天 {time} 有預約喔！」
- 日期
- 時間
- 服務項目
- 結語：「期待您的光臨！」

**色彩：**
- 標題：Gold（#FFD700）

---

## Automated Features

### 每日提醒系統

**運作方式：**

1. 每天上午 9:00（可調整）由時間驅動觸發器執行
2. 腳本掃描 Bookings 分頁
3. 找出以下條件的預約：
   - 日期 = 明天
   - 狀態 = Confirmed
4. 對每位顧客發送提醒

**設定：**

1. 在 Apps Script 編輯器點選 Triggers（⏰）
2. 新增觸發器：
   - Function：`checkReminders`
   - Event：Time-driven
   - Type：Day timer
   - Time：9am to 10am

**客製化：**

要更改提醒時間：
- 直接調整觸發器設定
- 無需修改程式碼

### Google 行事曆同步

**啟用後**，已確認的預約將自動建立行程。

**事件內容：**
- 標題：`{Service} - {Customer Name}`
- 開始時間：預約日期與時間
- 時長：預設 1 小時
- 說明：預約 ID 與顧客資訊

**設定方式：**

1. 從 Google 行事曆設定取得 Calendar ID
2. 於 Script Properties 填入 `ADMIN_CALENDAR_ID`

### 顧客追蹤（CRM）

**自動管理使用者紀錄：**

- 新顧客：在 Users 分頁建立紀錄
- 舊顧客：更新 LastVisit 並遞增 TotalVisits
- 便於追蹤忠誠度與歷史

**應用情境：**
- 辨識 VIP（TotalVisits 較高）
- 推送目標性行銷
- 觀察回流與留存

---

## Tips and Best Practices

### 給管理者

1. 固定檢查待審預約
2. 儘速回覆：24 小時內審核體驗最佳
3. 變更時間前請先與顧客確認
4. 觀察統計趨勢（每日／每週）
5. 維護服務清單（季節性上架／下架）
6. 每月匯出一次試算表備份

### 給店家經營者

1. 宣傳 LIFF 連結：官方帳號檔案頁、Rich Menu、群發
2. 制定預約與取消政策
3. 訓練員工熟悉管理後台
4. 定期檢視顧客備註
5. 善用試算表做分析與報表

### 給開發者

1. 上線前務必完整測試所有流程
2. 定期查看 Apps Script 執行紀錄
3. 管理版本與異動
4. 正式環境請替後台加入驗證
5. 資料量大時請封存舊預約

---

## FAQ

### 一般問題

**Q：顧客能自行取消預約嗎？**  
A：目前需由顧客聯繫店家。可延伸系統新增「取消功能」。

**Q：可以新增自訂欄位嗎？**  
A：可以！請同時調整表單、後端程式與試算表結構。

**Q：系統免費嗎？**  
A：Google Apps Script 與 LINE Messaging API 皆有免費額度，請依平台限制使用。

**Q：可支援多門市／多地點嗎？**  
A：可，但需調整程式以支援多據點邏輯。

### 顧客相關

**Q：顧客說沒收到通知**  
A：請檢查：
1. Channel Access Token 是否正確
2. 是否有正確取得顧客的 UserID
3. Apps Script 執行紀錄是否有錯誤
4. 顧客是否封鎖你的官方帳號

**Q：顧客打不開預約表單**  
A：請確認：
1. LIFF URL 是否正確
2. 是否在 LINE App 內開啟（非瀏覽器）
3. LIFF Endpoint URL 設定是否正確

### 後台相關

**Q：後台沒有載入預約**  
A：請確認：
1. Script Properties 的 SHEET_ID 是否正確
2. 分頁名稱是否精確為「Bookings」（區分大小寫）
3. 欄位結構是否正確

**Q：無法批准預約**  
A：請檢查：
1. Channel Access Token 是否有效
2. 腳本是否具備編輯試算表的權限
3. 瀏覽器主控台是否有 JavaScript 錯誤

**Q：未建立行事曆事件**  
A：請確認：
1. 是否正確設定 `ADMIN_CALENDAR_ID`
2. 腳本是否有權限存取行事曆
3. 行事曆是否存在且可存取

### 技術相關

**Q：如何更新已部署的程式碼？**  
A：請參見 DEPLOYMENT.md 的更新部署說明。

**Q：可以自訂通知內容嗎？**  
A：可以！在 `Code.gs` 中調整 Flex Message JSON，例如 `sendConfirmationMessage()`。

**Q：如何替後台加入驗證？**  
A：可於 `doGet()` 中加入 Google OAuth 或密碼保護。

**Q：可以匯出預約資料嗎？**  
A：可以！在 Google 試算表：檔案 ＞ 下載 ＞ CSV 或 Excel。

---

## Customization Examples

### 調整通知色彩

在 Flex Messages 中修改 `backgroundColor`：

```javascript
hero: {
  type: 'box',
  layout: 'vertical',
  contents: [...],
  backgroundColor: '#YOUR_COLOR', // 在此更改
  paddingAll: '20px'
}
```

### 新增服務項目

1. 開啟 Google 試算表 ＞ Services 分頁
2. 新增資料列：
   ```
   7 | 精緻美甲 | 150 | 2800
   ```
3. 服務會立即顯示於預約表單

### 調整預約表單欄位

修改 `index.html`：
1. 在表單中加入新的輸入欄位
2. 更新 JavaScript 以擷取該欄位
3. 於 `Code.gs` 的 `createBooking()` 中寫入該資料
4. 在試算表 Bookings 分頁加入對應欄位

---

## Support and Maintenance

### 例行維運

**每日：**
- 檢查待審預約
- 回覆顧客訊息

**每週：**
- 檢視已完成預約
- 檢查執行紀錄錯誤
- 視需求調整服務

**每月：**
- 備份 Google 試算表
- 封存舊預約
- 分析預約趨勢

**每季：**
- 視需要更新 Channel Access Token
- 程式碼優化
- 檢查 Apps Script 更新

### 取得協助

若需要協助：

1. 參考文件：
   - 初始設定：SETUP.md
   - 部署問題：DEPLOYMENT.md
   - 資料結構：SCHEMA.md

2. 檢視紀錄：
   - Apps Script 執行紀錄
   - 瀏覽器主控台（F12）
   - LINE Developers Console

3. 常用資源：
   - [Google Apps Script 社群](https://stackoverflow.com/questions/tagged/google-apps-script)
   - [LINE Developers 社群](https://www.line-community.me/)

---

## Credits

本系統基於美業情境需求而設計：
- 低成本
- 高效率
- 易於管理
- 專業呈現
- 自動化流程

採用技術：
- Google Apps Script
- LINE LIFF & Messaging API
- Google Sheets
- HTML／CSS／JavaScript

---

## License

本專案以「原樣」提供，可用於教育與商用，歡迎依需求修改。

---

## Version History

**v1.0.0**（目前版）
- 初版發布
- 透過 LIFF 的顧客預約
- 管理後台
- LINE Flex Message 通知
- 每日自動提醒
- Google 行事曆整合
- 顧客追蹤（CRM）

---

**最後更新**：2025 年 12 月
