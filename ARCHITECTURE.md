# System Architecture Overview

## 📐 Architecture Diagram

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

## 🔄 Data Flow

### 1. Booking Creation Flow

```
Customer → LIFF Form → Apps Script (doPost) → Google Sheets (Bookings)
                                            → Update Users sheet
                                            → Return success
```

### 2. Booking Approval Flow

```
Admin → Admin Dashboard → Apps Script (updateStatus) → Update Sheets
                                                     → LINE Push API (Confirmation)
                                                     → Calendar API (Optional)
```

### 3. Daily Reminder Flow

```
Time Trigger (9 AM) → checkReminders() → Query Sheets (tomorrow's bookings)
                                       → LINE Push API (Reminder messages)
```

## 🗂️ File Structure

```
Small-Shop-Line-Booking/
│
├── Code.gs                 # Main backend logic (Google Apps Script)
│   ├── doGet()            # HTTP GET handler (serve HTML)
│   ├── doPost()           # HTTP POST handler (API endpoints)
│   ├── createBooking()    # Create new booking
│   ├── getBookings()      # Retrieve bookings
│   ├── updateBookingStatus() # Approve/reject
│   ├── rescheduleBooking()   # Change time
│   ├── pushLineMessage()     # Send LINE notifications
│   ├── syncToCalendar()      # Google Calendar sync
│   └── checkReminders()      # Daily reminder trigger
│
├── index.html             # Customer booking form (LIFF)
│   ├── LIFF SDK integration
│   ├── Form validation
│   ├── Service selection
│   └── Booking submission
│
├── admin.html             # Admin dashboard
│   ├── Booking list view
│   ├── Status filtering
│   ├── Approve/reject buttons
│   ├── Reschedule modal
│   └── Statistics display
│
├── appsscript.json        # Google Apps Script config
│
├── .gitignore             # Git ignore rules
│
├── LICENSE                # MIT License
│
├── README.md              # Project overview
├── QUICKSTART.md          # 30-minute setup guide
├── SETUP.md               # Complete setup instructions
├── DEPLOYMENT.md          # Deployment guide
├── SCHEMA.md              # Database schema
├── USAGE.md               # Usage guide
└── ARCHITECTURE.md        # This file
```

## 📊 Database Schema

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

## 🔐 Security Architecture

```
┌────────────────────────────────────────────┐
│        Security Layers                     │
├────────────────────────────────────────────┤
│                                            │
│  1. LINE Authentication                    │
│     • LIFF requires LINE login             │
│     • UserID captured automatically        │
│                                            │
│  2. Google Apps Script Security            │
│     • Script Properties for secrets        │
│     • Never expose tokens in code          │
│     • Execution logs monitoring            │
│                                            │
│  3. Google Sheets Permissions              │
│     • Restricted sharing                   │
│     • Script has edit access only          │
│     • Version history for audit trail      │
│                                            │
│  4. API Authentication                     │
│     • LINE Channel Access Token            │
│     • Validated requests only              │
│                                            │
│  5. Admin Access Control                   │
│     • Consider adding authentication       │
│     • Monitor access logs                  │
│                                            │
└────────────────────────────────────────────┘
```

## 🚀 Deployment Architecture

### Development Environment

```
Local Files → clasp push → Google Apps Script → Test Deployment
                                              → Test with LIFF test URL
```

### Production Environment

```
Google Apps Script → Deploy as Web App → Production URL
                                       ↓
                   LINE LIFF ← Configure endpoint URL
                                       ↓
                   LINE Official Account → Share with customers
```

## 📱 Client Interaction Flow

### Customer Journey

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

### Admin Journey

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

## 🔧 Technology Stack Details

### Frontend

- **HTML5**: Structure
- **CSS3**: Styling with gradients and animations
- **JavaScript (ES6+)**: Logic and LIFF integration
- **LINE LIFF SDK 2.x**: LINE authentication and profile

### Backend

- **Google Apps Script (V8 Runtime)**: Server-side logic
- **Google Sheets API**: Database operations
- **Google Calendar API**: Optional calendar sync
- **LINE Messaging API**: Push notifications

### Integration Points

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

## 📈 Scalability Considerations

### Current Limitations

- **Google Apps Script quotas**:
  - Daily executions: 20,000 (free), 400,000 (paid)
  - Concurrent executions: Limited
  - Execution time: 6 minutes per execution

- **Google Sheets limits**:
  - 5 million cells per spreadsheet
  - 40,000 rows recommended for performance

### Scaling Strategies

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

## 🔄 System Updates

### Update Workflow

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

### Rollback Procedure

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

## 📊 Monitoring & Logging

### What to Monitor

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

### Logging Points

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

## 🎯 Performance Optimization

### Current Performance

- **Form load time**: < 2 seconds
- **Booking submission**: 2-3 seconds
- **Admin dashboard load**: 3-5 seconds (depends on data size)
- **LINE notification**: < 1 second (API call)

### Optimization Tips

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

## 🔄 Backup & Recovery

### Backup Strategy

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

### Recovery Procedure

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

## 📞 Support Workflow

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

## 🎓 Learning Resources

### For Beginners

1. Start with QUICKSTART.md
2. Follow SETUP.md step-by-step
3. Read USAGE.md for operations
4. Experiment with test bookings

### For Developers

1. Study Code.gs architecture
2. Understand Apps Script APIs
3. Learn LINE LIFF SDK
4. Read LINE Messaging API docs

### For Business Owners

1. Focus on USAGE.md
2. Train staff on admin dashboard
3. Monitor statistics regularly
4. Gather customer feedback

---

**Last Updated**: December 2025  
**Version**: 1.0.0  
**Architecture**: Microservices (LINE + Google Apps Script + Google Sheets)
