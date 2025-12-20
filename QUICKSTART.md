# 🚀 快速開始指南（Quick Start）

這是一份讓你快速啟動 LINE 美業預約系統的速查手冊。若需要更完整步驟，請參考各專題文件。

## 📋 事前準備清單

開始前請確認：

- [ ] Google 帳號
- [ ] LINE Developers 帳號
- [ ] LINE 官方帳號（已啟用 Messaging API）
- [ ] 具備 Google Apps Script 基本概念
- [ ] 預留約 30–60 分鐘完成初始設定

## 🎯 5 分鐘總覽

本系統提供：
1. 透過 LINE LIFF 的「客戶預約表單」
2. 「管理後台」審核與管理預約
3. 使用 Flex Message 的「自動 LINE 通知」
4. 「每日提醒」明日預約
5. 「Google 行事曆同步」（選用）
6. 「顧客追蹤（CRM）」

## 📚 文件對照

| 檔案 | 目的 | 何時使用 |
|------|------|----------|
| **[SETUP.md](SETUP.md)** | 完整安裝設定指南 | 第一次安裝 |
| **[DEPLOYMENT.md](DEPLOYMENT.md)** | 部署到 Apps Script | 準備上線時 |
| **[SCHEMA.md](SCHEMA.md)** | 資料庫結構說明 | 建立 Google 試算表 |
| **[USAGE.md](USAGE.md)** | 使用指南與範例 | 日常操作 |
| **README.md** | 專案概述與需求 | 快速理解系統 |

## ⚡ 快速安裝（約 30 分鐘）

### Step 1：建立 Google 試算表（約 5 分鐘）

1. 建立一個新的 Google 試算表
2. 新增 3 個分頁：**Bookings**、**Services**、**Users**
3. 依 [SCHEMA.md](SCHEMA.md) 指定欄位名稱建立表頭
4. 加入示例服務：
   ```
   ID | ServiceName | Duration (mins) | Price
   1  | 基礎保養     | 60              | 1000
   2  | 光療指甲     | 120             | 1800
   3  | 美睫服務     | 90              | 1500
   ```
5. 從網址列複製試算表 ID

### Step 2：設定 LINE（約 10 分鐘）

1. 前往 [LINE Developers Console](https://developers.line.biz/)
2. 建立 Messaging API Channel
3. 取得 **Channel Access Token**
4. 建立 LIFF App（Full 尺寸）
5. 複製 **LIFF ID**

### Step 3：部署 Apps Script（約 10 分鐘）

1. 前往 [Google Apps Script](https://script.google.com/)
2. 建立新專案
3. 複製 `Code.gs` → 貼上到 Code.gs
4. 新增 HTML：`index` → 複製 `index.html` 內容 → 貼上
5. 新增 HTML：`admin` → 複製 `admin.html` 內容 → 貼上
6. 複製 `appsscript.json` 內容 → 取代專案中的 appsscript.json
7. 以 Web App 方式部署（Execute as：Me、Access：Anyone）
8. 複製 **Web App URL**

### Step 4：設定腳本屬性（約 3 分鐘）

在 Apps Script 中新增 Script Properties：

```
CHANNEL_ACCESS_TOKEN = [你的 LINE Channel Access Token]
SHEET_ID = [你的 Google Sheet ID]
LIFF_ID = [你的 LIFF ID]
ADMIN_CALENDAR_ID = [選用：你的 Google Calendar ID]
```

### Step 5：串接 LINE（約 2 分鐘）

1. 回到 LINE Developers Console
2. 編輯 LIFF App
3. 設定 Endpoint URL：`[Web App URL]?page=index`
4. 儲存

### Step 6：測試！（約 5 分鐘）

1. 從 LINE Console 取得 LIFF URL
2. 在 LINE App 中開啟
3. 送出一筆測試預約
4. 開啟管理後台：`[Web App URL]?page=admin`
5. 審核通過該筆預約
6. 查看是否收到 LINE 通知

## 🔑 常用網址

安裝完成後，建議加入書籤：

| 用途 | URL 格式 | 範例 |
|------|---------|------|
| **管理後台** | `[WebAppURL]?page=admin` | `https://script.google.com/.../exec?page=admin` |
| **客戶表單** | `https://liff.line.me/[LIFF_ID]` | `https://liff.line.me/1234567890-abcdefgh` |
| **Google 試算表** | 試算表網址 | 你的預約資料庫 |
| **Apps Script** | 腳本網址 | 用於更新程式碼 |

## 🎨 快速客製化技巧

### 更改品牌色

在 `index.html` 與 `admin.html` 中修改：
```css
background: linear-gradient(135deg, #27ACB2 0%, #1a8a8f 100%);
/* 將 #27ACB2 換成你的品牌色 */
```

### 新增服務項目

在 Google 試算表 → Services 分頁：
```
7 | 新服務名稱 | 120 | 2000
```
會立即顯示於預約表單！

### 修改通知色彩

於 `Code.gs` 中，找到 Flex Message 相關函式並調整：
```javascript
backgroundColor: '#27ACB2'  // 你的顏色
```

### 更改提醒時間

Apps Script → Triggers → 編輯 `checkReminders` 觸發器 → 調整時間

## 🐛 常見問題速修

| 問題 | 快速修復 |
|------|----------|
| 無法進入後台 | 檢查 Web App「Who has access」是否為「Anyone」 |
| LIFF 無法開啟 | 必須在 LINE App 內開啟，非一般瀏覽器 |
| 未收到 LINE 通知 | 確認 Channel Access Token 是否正確 |
| 服務沒載入 | 檢查分頁名稱是否為「Services」且拼字正確 |
| 無法寫入預約 | 檢查 Script Properties 的 Sheet ID |

## 📱 行動裝置存取

### 給顧客：
1. 讓顧客加入你的 LINE 官方帳號
2. 建立含 LIFF 連結的 Rich Menu 按鈕
3. 或在歡迎訊息中附上 LIFF 連結

### 給管理者：
1. 用手機將後台網址加入書籤
2. 加到主畫面，快速開啟

## 🔒 安全檢查清單

上線前請確認：

- [ ] Google 試算表共用權限為「受限」
- [ ] 妥善保管 Channel Access Token
- [ ] 視需求替後台加入身分驗證
- [ ] 建立定期備份流程
- [ ] 啟用 Google 與 LINE 的兩步驟驗證
- [ ] 每週檢視執行紀錄

## 📊 成效追蹤指標

上線後可追蹤：

- **預約轉換率**：表單瀏覽 → 送出比例
- **審核時間**：從送出到批准所需時間
- **顧客滿意度**：可用後續回訪評估
- **爽約率**：已確認 vs. 已完成
- **熱門服務**：被預約最多的項目
- **尖峰時段**：顧客較常預約的時間

## 🎓 學習路徑

若你對相關技術較不熟：

1. **第 1 週**：完成基本安裝，用個人 LINE 測試
2. **第 2 週**：調整 UI，加入你的服務
3. **第 3 週**：與內部同事測試並收集回饋
4. **第 4 週**：小規模試營運
5. **第 5 週起**：正式上線並持續優化

## 💡 實用建議

1. 上線前務必「完整測試」
2. 每週備份一次 Google 試算表
3. 前幾週密切「監控執行紀錄」
4. 將你做的修改「簡單紀錄」
5. 每月「封存舊預約」（建議 6 個月以上）
6. 服務內容「依季節更新」
7. 「訓練員工」熟悉管理後台
8. 對顧客「說明回覆時效」
9. 善用「備註欄」記錄特殊需求
10. 每月「分析數據」找出改進

## 📞 支援資源

### 官方文件
- [Google Apps Script Docs](https://developers.google.com/apps-script)
- [LINE Developers Docs](https://developers.line.biz/)
- [LIFF Documentation](https://developers.line.biz/en/docs/liff/)

### 社群
- [Apps Script Stack Overflow](https://stackoverflow.com/questions/tagged/google-apps-script)
- [LINE Developers Community](https://www.line-community.me/)

### 紀錄與偵錯
- Apps Script：View → Executions
- 瀏覽器：F12 → Console
- LINE：Developers Console → Logs

## 🎉 安裝完成後的下一步

1. 「品牌化」你的顏色、Logo、文案
2. 「新增服務」：更新 Services 分頁
3. 「設定排程」：啟用每日提醒
4. 「教育訓練」：示範管理後台操作
5. 「建立 Rich Menu」於 LINE 官方帳號
6. 「端到端流程測試」
7. 「小規模試營運」：先邀請親友測試
8. 「收集回饋」並持續改善
9. 「正式上線」：對外宣傳
10. 「監控與優化」：持續追蹤表現

## 📈 擴充建議

當你準備規模化：

- 多人帳號與權限管理
- 付款金流整合
- 備援用的 SMS 通知
- 分析儀表板
- 打包成行動 App 版本
- 庫存/耗材管理
- 候補/候位機制
- 顧客評價與回饋

## ✅ 上線前最終清單

對外開放前請確認：

- [ ] 三個分頁均已建立且表頭正確
- [ ] Services 已填入實際服務
- [ ] Apps Script 已成功部署
- [ ] Script Properties 已全部設定
- [ ] LIFF Endpoint URL 已設定
- [ ] Channel Access Token 可正常使用
- [ ] 測試預約可送出並審核通過
- [ ] 顧客可收到 LINE 通知
- [ ] 管理後台可正常開啟
- [ ] 行事曆同步正常（若啟用）
- [ ] 已建立每日提醒觸發器
- [ ] 員工已完成後台訓練
- [ ] 已建立備份流程
- [ ] 已準備顧客服務流程

## 🎊 一切就緒！

完成安裝與測試後：

1. 把 LIFF 連結分享給顧客
2. 於管理後台監控預約
3. 盡快回覆與審核
4. 享受自動化預約系統帶來的效率！🎉

---

需要幫助？請參考詳細文件：
- 安裝問題 → [SETUP.md](SETUP.md)
- 部署問題 → [DEPLOYMENT.md](DEPLOYMENT.md)
- 資料庫問題 → [SCHEMA.md](SCHEMA.md)
- 操作問題 → [USAGE.md](USAGE.md)

**版本**：1.0.0｜**最後更新**：2025 年 12 月
