# LINE Beauty Booking System - Usage Guide

Complete guide for using the LINE Beauty Booking System after deployment.

## Table of Contents

- [System Overview](#system-overview)
- [User Roles](#user-roles)
- [Customer Journey](#customer-journey)
- [Admin Operations](#admin-operations)
- [LINE Notifications](#line-notifications)
- [Automated Features](#automated-features)
- [Tips and Best Practices](#tips-and-best-practices)
- [FAQ](#faq)

---

## System Overview

The LINE Beauty Booking System is a comprehensive booking management solution that integrates:

- **LINE LIFF**: Customer-facing booking interface
- **Google Apps Script**: Backend logic and API
- **Google Sheets**: Database for bookings, services, and customers
- **LINE Messaging API**: Automated notifications
- **Google Calendar**: (Optional) Booking synchronization

### Key Features

✅ Self-service booking through LINE  
✅ Admin dashboard for managing bookings  
✅ Automated LINE notifications with Flex Messages  
✅ Daily reminder system  
✅ Customer relationship management  
✅ Google Calendar integration  
✅ Mobile-responsive design  

---

## User Roles

### 1. Customer
- Submit booking requests via LINE
- Receive booking confirmations and updates
- Get automated reminders

### 2. Admin/Staff
- Review and approve bookings
- Reschedule appointments
- View booking statistics
- Manage services and pricing

---

## Customer Journey

### Step 1: Access Booking Form

Customers can access the booking form in two ways:

**Option A: Through LINE Official Account**
1. Add your business LINE Official Account
2. Send a message or click on a rich menu button
3. LIFF app opens automatically

**Option B: Direct LIFF URL**
1. Share the LIFF URL: `https://liff.line.me/[YOUR_LIFF_ID]`
2. Customer opens in LINE app
3. Booking form loads

### Step 2: Fill Out Booking Form

The form automatically captures:
- LINE UserID (for notifications)
- LINE Display Name (auto-filled in name field)

Customer needs to provide:
- **Name**: Full name (required)
- **Phone**: Contact number in format 0912345678 (required)
- **Date**: Booking date (cannot be in the past) (required)
- **Time**: Preferred time (supports any time like 11:13) (required)
- **Service**: Select from available services (required)
- **Note**: Any special requirements (optional)

### Step 3: Submit Booking

1. Click "送出預約" (Submit Booking)
2. Form validates all required fields
3. Data is sent to backend
4. Success message appears
5. LIFF window closes automatically after 3 seconds

### Step 4: Wait for Confirmation

- Booking status is set to "Pending"
- Customer receives success message in the form
- Waits for admin to review

### Step 5: Receive Confirmation

When admin approves:
- Customer receives a **Confirmation Flex Message** in LINE
- Booking status changes to "Confirmed"
- If calendar sync is enabled, event is added to Google Calendar

---

## Admin Operations

### Accessing the Admin Dashboard

1. Open the admin URL: `[YOUR_WEB_APP_URL]?page=admin`
2. Bookmark this URL for quick access
3. No login required (consider adding authentication for production)

### Dashboard Overview

The dashboard displays:

**Statistics Cards:**
- 待審核 (Pending): Number of bookings waiting for approval
- 已確認 (Confirmed): Number of confirmed bookings
- 今日預約 (Today): Number of bookings scheduled for today
- 總預約數 (Total): Total number of bookings

**Filters:**
- Status filter: All, Pending, Confirmed, Completed, Cancelled
- Refresh button to reload data

### Managing Bookings

#### 1. Approve a Booking

For bookings with "Pending" status:

1. Find the booking in the list
2. Click **"✓ 批准"** (Approve) button
3. Confirm the action
4. System will:
   - Update status to "Confirmed"
   - Send confirmation notification to customer via LINE
   - Sync to Google Calendar (if configured)

#### 2. Reject a Booking

For bookings with "Pending" status:

1. Find the booking in the list
2. Click **"✗ 拒絕"** (Reject) button
3. Confirm the action
4. System will:
   - Update status to "Cancelled"
   - Send cancellation notification to customer via LINE

#### 3. Reschedule a Booking

For bookings with "Pending" or "Confirmed" status:

1. Find the booking in the list
2. Click **"🔄 變更時間"** (Reschedule) button
3. In the modal, enter:
   - New date
   - New time
4. Click **"確認變更"** (Confirm Change)
5. System will:
   - Update booking date and time
   - Send reschedule notification showing old vs new time

### Managing Services

To add or modify services:

1. Open your Google Sheet
2. Go to the "Services" tab
3. Add a new row or modify existing rows:
   - ID: Unique number
   - ServiceName: Display name
   - Duration (mins): Service duration
   - Price: Price in TWD
4. Changes appear immediately in the booking form

Example:
```
ID | ServiceName | Duration (mins) | Price
6  | VIP套餐     | 180             | 3500
```

---

## LINE Notifications

All notifications use **LINE Flex Messages** for a professional look.

### 1. Confirmation Message (Approved)

Sent when admin approves a booking.

**Content:**
- ✅ Header: "預約確認"
- Customer name
- Booking date
- Booking time
- Service name
- Footer: "期待您的光臨！"

**Colors:**
- Header: Teal (#27ACB2)
- Body: White background
- Text: Professional gray tones

### 2. Cancellation Message (Rejected)

Sent when admin rejects a booking.

**Content:**
- ❌ Header: "預約已取消"
- Booking date
- Booking time
- Service name

**Colors:**
- Header: Red (#FF6B6B)

### 3. Reschedule Message

Sent when admin changes booking time.

**Content:**
- 🔄 Header: "預約變更"
- Old date and time (struck through)
- New date and time (highlighted)
- Service name

**Colors:**
- Header: Orange (#FFA500)
- New time: Teal (emphasized)

### 4. Reminder Message

Sent automatically one day before booking.

**Content:**
- ⏰ Header: "預約提醒"
- Message: "提醒您，明天 {time} 有預約喔！"
- Booking date
- Booking time
- Service name
- Footer: "期待您的光臨！"

**Colors:**
- Header: Gold (#FFD700)

---

## Automated Features

### Daily Reminder System

**How it works:**

1. Time-driven trigger runs daily at 9:00 AM (configurable)
2. Script scans the Bookings sheet
3. Finds all bookings with:
   - Date = Tomorrow
   - Status = Confirmed
4. Sends reminder message to each customer

**Setup:**

1. In Apps Script editor, click Triggers (⏰)
2. Add trigger:
   - Function: `checkReminders`
   - Event: Time-driven
   - Type: Day timer
   - Time: 9am to 10am

**Customization:**

To change reminder time:
- Modify the trigger settings
- No code changes required

### Google Calendar Sync

**When enabled**, confirmed bookings automatically create calendar events.

**Event details:**
- Title: `{Service} - {Customer Name}`
- Start time: Booking date and time
- Duration: 1 hour (default)
- Description: Booking ID and customer info

**Setup:**

1. Get your Calendar ID from Google Calendar settings
2. Add it to Script Properties as `ADMIN_CALENDAR_ID`

### Customer Tracking (CRM)

**Automatic user record management:**

- New customer: Creates record in Users sheet
- Returning customer: Updates LastVisit and increments TotalVisits
- Track customer loyalty and history

**Use cases:**
- Identify VIP customers (high TotalVisits)
- Send targeted promotions
- Analyze customer retention

---

## Tips and Best Practices

### For Admins

1. **Check bookings regularly**: Set a routine to check pending bookings
2. **Respond quickly**: Approve/reject within 24 hours for better customer experience
3. **Use reschedule carefully**: Always confirm with customer before rescheduling
4. **Monitor statistics**: Track daily/weekly trends
5. **Keep services updated**: Add seasonal services, remove unavailable ones
6. **Backup data**: Export Google Sheets monthly

### For Business Owners

1. **Promote LIFF URL**: Share in LINE Official Account profile, rich menus, and broadcasts
2. **Set clear policies**: Define booking rules and cancellation policies
3. **Train staff**: Ensure all staff know how to use the admin dashboard
4. **Monitor feedback**: Check customer notes regularly
5. **Analyze data**: Use Google Sheets to create reports and insights

### For Developers

1. **Test thoroughly**: Test all flows before going live
2. **Monitor logs**: Check Apps Script execution logs regularly
3. **Version control**: Keep track of code changes
4. **Security**: Add authentication to admin dashboard for production
5. **Scale carefully**: Archive old bookings if sheet grows large

---

## FAQ

### General Questions

**Q: Can customers cancel their own bookings?**  
A: Currently, customers must contact you directly. You can extend the system to add a cancellation feature.

**Q: Can I add more custom fields?**  
A: Yes! Modify the form, backend code, and Google Sheets structure.

**Q: Is this system free?**  
A: Google Apps Script and LINE Messaging API have free tiers. Check limits on their respective platforms.

**Q: Can I use this for multiple shops/locations?**  
A: Yes, but you'll need to modify the code to handle multi-location logic.

### Customer Questions

**Q: Customer says they didn't receive a notification**  
A: Check:
1. LINE Channel Access Token is correct
2. Customer's UserID was captured correctly
3. Apps Script execution logs for errors
4. Customer has not blocked your LINE Official Account

**Q: Customer can't open the booking form**  
A: Ensure:
1. LIFF URL is correct
2. Customer is opening it in LINE app (not browser)
3. LIFF endpoint URL is configured correctly

### Admin Questions

**Q: Admin dashboard not loading bookings**  
A: Verify:
1. SHEET_ID in Script Properties is correct
2. Sheet name is exactly "Bookings" (case-sensitive)
3. Sheet has the correct column structure

**Q: Can't approve bookings**  
A: Check:
1. LINE Channel Access Token is valid
2. Script has permission to edit the sheet
3. Browser console for JavaScript errors

**Q: Calendar events not being created**  
A: Ensure:
1. ADMIN_CALENDAR_ID is set correctly
2. Script has permission to access the calendar
3. Calendar exists and is accessible

### Technical Questions

**Q: How to update the deployed code?**  
A: See DEPLOYMENT.md for instructions on updating deployments.

**Q: Can I customize the notification messages?**  
A: Yes! Edit the Flex Message JSON in Code.gs functions like `sendConfirmationMessage()`.

**Q: How to add authentication to admin dashboard?**  
A: Implement Google OAuth or password protection in the `doGet()` function.

**Q: Can I export booking data?**  
A: Yes! Use Google Sheets: File > Download > CSV or Excel format.

---

## Customization Examples

### Change Notification Colors

Edit the `backgroundColor` in Flex Messages:

```javascript
hero: {
  type: 'box',
  layout: 'vertical',
  contents: [...],
  backgroundColor: '#YOUR_COLOR', // Change this
  paddingAll: '20px'
}
```

### Add a New Service

1. Open Google Sheet > Services tab
2. Add new row:
   ```
   7 | 精緻美甲 | 150 | 2800
   ```
3. Service appears immediately in booking form

### Modify Booking Form Fields

Edit `index.html`:
1. Add new input field in the form
2. Update JavaScript to capture the new field
3. Update `createBooking()` in `Code.gs` to save it
4. Add column to Bookings sheet in Google Sheets

---

## Support and Maintenance

### Regular Maintenance Tasks

**Daily:**
- Check pending bookings
- Respond to customer inquiries

**Weekly:**
- Review completed bookings
- Check execution logs for errors
- Update services if needed

**Monthly:**
- Backup Google Sheets data
- Review and archive old bookings
- Analyze booking trends

**Quarterly:**
- Update LINE Channel Access Token if needed
- Review and optimize code
- Check for Google Apps Script updates

### Getting Help

If you need assistance:

1. Check the documentation files:
   - SETUP.md for initial setup
   - DEPLOYMENT.md for deployment issues
   - SCHEMA.md for database structure

2. Review logs:
   - Apps Script execution logs
   - Browser console (F12)
   - LINE Developers Console

3. Common resources:
   - [Google Apps Script Community](https://stackoverflow.com/questions/tagged/google-apps-script)
   - [LINE Developers Community](https://www.line-community.me/)

---

## Credits

Developed based on requirements for beauty businesses requiring:
- Low-cost solution
- High efficiency
- Easy management
- Professional presentation
- Automated workflows

Built with:
- Google Apps Script
- LINE LIFF & Messaging API
- Google Sheets
- HTML/CSS/JavaScript

---

## License

This project is provided as-is for educational and commercial use. Feel free to modify and adapt it to your needs.

---

## Version History

**v1.0.0** (Current)
- Initial release
- Customer booking via LIFF
- Admin dashboard
- LINE Flex Message notifications
- Automated daily reminders
- Google Calendar integration
- Customer tracking (CRM)

---

**Last Updated**: December 2025
