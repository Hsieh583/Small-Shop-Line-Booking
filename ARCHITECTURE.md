# 系統架構總覽（Architecture）

## 📐 架構圖（Architecture Diagram）

```
┌─────────────────────────────────────────────────────────────────────┐
│                         LINE Platform                                │
│  ┌──────────────────┐         ┌───────────────────┐                │
│  │ LINE Official    │         │  LINE LIFF        │                │
│  │ Account          │◄────────┤  (Customer Form)  │                │
│  │ (Messaging API)  │         └─────────┬─────────┘                │
│  └────────┬─────────┘                   │                          │
└───────────┼─────────────────────────────┼──────────────────────────┘
            │                             │
            │ Push Messages               │ Submit Booking
            │                             │
            ▼                             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Google Apps Script Backend                        │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                         Code.gs                              │   │
│  │  ┌──────────┐  ┌───────────┐  ┌────────────┐  ┌──────────┐ │   │
│  │  │ doGet()  │  │ doPost()  │  │pushMessage │  │checkRem..│ │   │
│  │  │ Routing  │  │ API Logic │  │Flex Message│  │Trigger   │ │   │
│  │  └────┬─────┘  └─────┬─────┘  └──────┬─────┘  └────┬─────┘ │   │
│  └───────┼──────────────┼────────────────┼─────────────┼───────┘   │
│          │              │                │             │           │
│          │              │                │             │           │
│  ┌───────▼──────┐  ┌────▼────────────────▼─────┐  ┌───▼────────┐  │
│  │   Serve      │  │   Google Sheets           │  │  Calendar  │  │
│  │   HTML       │  │  ┌─────────────────────┐  │  │   Sync     │  │
│  │ index.html   │  │  │ Bookings            │  │  │ (Optional) │  │
│  │ admin.html   │  │  │ Services            │  │  └────────────┘  │
│  └──────────────┘  │  │ Users               │  │                  │
│                    │  └─────────────────────┘  │                  │
│                    └──────────────────────────┘                   │
└─────────────────────────────────────────────────────────────────────┘
            │                             │
            │                             │
            ▼                             ▼
┌─────────────────────┐       ┌────────────────────────┐
│  Customer           │       │  Admin                 │
│  (Mobile/LINE)      │       │  (Desktop/Mobile)      │
│                     │       │                        │
│  • Book services    │       │  • View bookings       │
│  • Get reminders    │       │  • Approve/reject      │
│  • Receive updates  │       │  • Reschedule          │
└─────────────────────┘       └────────────────────────┘
```

## 🔄 資料流程（Data Flow）

### 1. 建立預約流程（Booking Creation）

```
Customer → LIFF Form → Apps Script (doPost) → Google Sheets (Bookings)
                                            → Update Users sheet
                                            → Return success
```

### 2. 預約審核流程（Approval）

```
Admin → Admin Dashboard → Apps Script (updateStatus) → Update Sheets
                                                     → LINE Push API (Confirmation)
                                                     → Calendar API (Optional)
```

### 3. 每日提醒流程（Daily Reminder）

```
Time Trigger (9 AM) → checkReminders() → Query Sheets (tomorrow's bookings)
                                       → LINE Push API (Reminder messages)
```

## 🗂️ 檔案結構（File Structure）

```
Small-Shop-Line-Booking/
│
├── Code.gs                 # 後端主程式（Google Apps Script）
│   ├── doGet()            # HTTP GET（提供 HTML）
│   ├── doPost()           # HTTP POST（API 端點）
│   ├── createBooking()    # 建立新預約
│   ├── getBookings()      # 讀取預約
│   ├── updateBookingStatus() # 批准／拒絕
│   ├── rescheduleBooking()   # 變更時間
│   ├── pushLineMessage()     # 發送 LINE 通知
│   ├── syncToCalendar()      # 同步 Google 行事曆
│   └── checkReminders()      # 每日提醒觸發
│
├── index.html             # 顧客預約表單（LIFF）
│   ├── LIFF SDK 串接
│   ├── 表單驗證
│   ├── 服務選擇
│   └── 預約提交
│
├── admin.html             # 管理後台
│   ├── 預約清單
│   ├── 狀態篩選
│   ├── 批准／拒絕按鈕
│   ├── 變更時間彈窗
│   └── 統計資訊
│
├── appsscript.json        # Google Apps Script 設定
│
├── .gitignore             # Git ignore rules
│
├── LICENSE                # MIT 授權
│
├── README.md              # 專案總覽
├── QUICKSTART.md          # 30 分鐘快速安裝
├── SETUP.md               # 完整安裝指引
├── DEPLOYMENT.md          # 部署指南
├── SCHEMA.md              # 資料庫結構
├── USAGE.md               # 使用指南
└── ARCHITECTURE.md        # 本文件
```

## 📊 資料庫結構（Database Schema）

```
┌─────────────────────────────────────────────────────────────┐
│                     Google Sheets Database                   │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Sheet 1: Bookings                                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ ID | UserID | Name | Phone | Date | Time | Service  │   │
│  │ Status | CreatedAt | Note                            │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Sheet 2: Services                                           │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ ID | ServiceName | Duration (mins) | Price           │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Sheet 3: Users                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ UserID | DisplayName | Phone | LastVisit | TotalVis │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## 🔐 安全性架構（Security Architecture）

```
┌────────────────────────────────────────────┐
│        Security Layers                     │
├────────────────────────────────────────────┤
│                                            │
│  1. LINE 驗證                               │
│     • LIFF 需登入 LINE                      │
│     • 自動取得使用者 UserID                 │
│                                            │
│  2. Google Apps Script 安全性               │
│     • 機密以 Script Properties 保存         │
│     • 切勿在程式碼中暴露 Token              │
│     • 監控執行紀錄                          │
│                                            │
│  3. Google Sheets 權限                      │
│     • 僅限授權共享                           │
│     • 腳本具備最低必要的編輯權限             │
│     • 使用版本歷史作為稽核軌跡             │
│                                            │
│  4. API 驗證                                │
│     • 使用 LINE Channel Access Token       │
│     • 僅接受經驗證的請求                    │
│                                            │
│  5. 後台存取控制                            │
│     • 建議加入身分驗證                      │
│     • 監控存取紀錄                          │
│                                            │
└────────────────────────────────────────────┘
```

## 🚀 部署架構（Deployment Architecture）

### 開發環境（Development）

```
Local Files → clasp push → Google Apps Script → Test Deployment
                                              → Test with LIFF test URL
```

### 正式環境（Production）

```
Google Apps Script → Deploy as Web App → Production URL
                                       ↓
                   LINE LIFF ← Configure endpoint URL
                                       ↓
                   LINE Official Account → Share with customers
```

## 📱 用戶互動流程（Client Interaction）

### 顧客旅程（Customer）

```
1. Open LINE App
   ↓
2. Access LIFF URL (via Official Account or direct link)
   ↓
3. LIFF initializes → Get UserID & Profile
   ↓
4. Fill booking form
   ↓
5. Submit → POST to Apps Script
   ↓
6. Success message → LIFF closes
   ↓
7. Wait for approval
   ↓
8. Receive LINE notification (Flex Message)
   ↓
9. Day before: Receive reminder
```

### 管理者旅程（Admin）

```
1. Open Admin Dashboard URL
   ↓
2. View pending bookings
   ↓
3. Review booking details
   ↓
4. Choose action:
   • Approve → Update status → Send confirmation
   • Reject → Update status → Send cancellation
   • Reschedule → Update time → Send reschedule notice
   ↓
5. Booking updated in Google Sheets
   ↓
6. Customer receives LINE notification
```

## 🔧 技術棧細節（Technology Stack）

### 前端（Frontend）

- **HTML5**: Structure
- **CSS3**: Styling with gradients and animations
- **JavaScript (ES6+)**: Logic and LIFF integration
- **LINE LIFF SDK 2.x**: LINE authentication and profile

### 後端（Backend）

- **Google Apps Script (V8 Runtime)**: Server-side logic
- **Google Sheets API**: Database operations
- **Google Calendar API**: Optional calendar sync
- **LINE Messaging API**: Push notifications

### 整合節點（Integration Points）

1. **LINE LIFF ↔ Apps Script**
   - HTTPS POST requests
   - JSON data exchange

2. **Apps Script ↔ Google Sheets**
   - SpreadsheetApp API
   - Direct read/write operations

3. **Apps Script ↔ LINE Messaging API**
   - HTTPS requests with Bearer token
   - Flex Message JSON format

4. **Apps Script ↔ Google Calendar**
   - CalendarApp API
   - Event creation and management

## 📈 可擴展性考量（Scalability）

### 目前限制

- **Google Apps Script quotas**:
  - Daily executions: 20,000 (free), 400,000 (paid)
  - Concurrent executions: Limited
  - Execution time: 6 minutes per execution

- **Google Sheets limits**:
  - 5 million cells per spreadsheet
  - 40,000 rows recommended for performance

### 擴展策略

1. **Short-term (< 1000 bookings/month)**
   - Current architecture is sufficient
   - Archive old bookings monthly

2. **Medium-term (1000-5000 bookings/month)**
   - Implement data pagination
   - Use multiple sheets for archiving
   - Optimize queries with indexes

3. **Long-term (> 5000 bookings/month)**
   - Consider migrating to Cloud SQL
   - Implement caching layer
   - Use Cloud Functions instead of Apps Script
   - Deploy separate microservices

## 🔄 系統更新（System Updates）

### 更新流程（Workflow）

```
1. Make changes to local files
   ↓
2. Test locally (if possible)
   ↓
3. Push to Apps Script (clasp push or manual)
   ↓
4. Test in Apps Script editor
   ↓
5. Create new deployment version
   ↓
6. Monitor execution logs
   ↓
7. Verify with test booking
```

### 回滾流程（Rollback）

```
1. Go to Apps Script → Deploy → Manage deployments
   ↓
2. Click edit on current deployment
   ↓
3. Change version to previous version
   ↓
4. Deploy
   ↓
5. Verify system is working
```

## 📊 監控與記錄（Monitoring & Logging）

### 監控重點

1. **Apps Script Executions**
   - Success/failure rates
   - Execution duration
   - Error messages

2. **LINE API Calls**
   - Notification delivery
   - API response codes
   - Rate limit status

3. **Google Sheets**
   - Data integrity
   - Row count growth
   - Duplicate entries

4. **User Experience**
   - Form submission success rate
   - Admin approval time
   - Customer satisfaction

### 記錄重點（Logging Points）

```
Code.gs:
├── Logger.log() for debugging
├── Error handling in try-catch
└── Execution logs in Apps Script console

Client-side:
├── console.log() for debugging
├── Browser developer tools
└── Network tab for API calls
```

## 🎯 效能優化（Performance）

### 目前效能

- **Form load time**: < 2 seconds
- **Booking submission**: 2-3 seconds
- **Admin dashboard load**: 3-5 seconds (depends on data size)
- **LINE notification**: < 1 second (API call)

### 最佳化建議

1. **Reduce API calls**
   - Batch operations when possible
   - Cache frequently accessed data

2. **Optimize Google Sheets queries**
   - Use getRange() instead of getDataRange() when possible
   - Filter data server-side

3. **Frontend optimization**
   - Minimize JavaScript bundle
   - Lazy load non-critical resources
   - Compress images and assets

## 🔄 備份與復原（Backup & Recovery）

### 備份策略

```
Daily (Automated):
└── Google Drive version history (automatic)

Weekly (Manual):
└── Export Google Sheets as CSV

Monthly (Manual):
└── Full system export
    ├── Google Sheets → CSV
    ├── Apps Script → Local files
    └── Configuration → Documentation

Yearly (Manual):
└── Complete archive with documentation
```

### 復原流程

```
1. Identify issue (data loss, corruption, etc.)
   ↓
2. Check Google Sheets version history
   ↓
3. Restore from previous version
   ↓
4. Verify data integrity
   ↓
5. Test system functionality
   ↓
6. Document incident
```

## 📞 支援流程（Support Workflow）

```
User Reports Issue
        ↓
Check System Status
        ↓
Review Execution Logs
        ↓
Identify Root Cause
        ↓
Apply Fix
        ↓
Test Solution
        ↓
Deploy to Production
        ↓
Notify User
        ↓
Document Solution
```

---

## 🎓 學習資源（Learning Resources）

### 初學者

1. Start with QUICKSTART.md
2. Follow SETUP.md step-by-step
3. Read USAGE.md for operations
4. Experiment with test bookings

### 開發者

1. Study Code.gs architecture
2. Understand Apps Script APIs
3. Learn LINE LIFF SDK
4. Read LINE Messaging API docs

### 店家經營者

1. Focus on USAGE.md
2. Train staff on admin dashboard
3. Monitor statistics regularly
4. Gather customer feedback

---

**最後更新**：2025 年 12 月  
**版本**：1.0.0  
**架構**：微服務（LINE + Google Apps Script + Google Sheets）
