# 🚀 Quick Start Guide

This is a quick reference guide to get the LINE Beauty Booking System up and running. For detailed instructions, refer to the specific documentation files.

## 📋 Prerequisites Checklist

Before starting, ensure you have:

- [ ] Google Account
- [ ] LINE Developers Account
- [ ] LINE Official Account (Messaging API Channel)
- [ ] Basic understanding of Google Apps Script
- [ ] About 30-60 minutes for initial setup

## 🎯 5-Minute Overview

This system provides:
1. **Customer booking form** via LINE LIFF
2. **Admin dashboard** for managing bookings
3. **Automated LINE notifications** using Flex Messages
4. **Daily reminders** for tomorrow's appointments
5. **Google Calendar sync** (optional)
6. **Customer tracking** for CRM

## 📚 Documentation Files

| File | Purpose | When to Use |
|------|---------|-------------|
| **[SETUP.md](SETUP.md)** | Complete setup guide | First-time setup |
| **[DEPLOYMENT.md](DEPLOYMENT.md)** | Deployment instructions | Deploying to Apps Script |
| **[SCHEMA.md](SCHEMA.md)** | Database structure | Setting up Google Sheets |
| **[USAGE.md](USAGE.md)** | Usage guide & examples | Daily operations |
| **README.md** | Project requirements | Understanding the system |

## ⚡ Quick Setup (30 Minutes)

### Step 1: Prepare Google Sheet (5 min)

1. Create a new Google Sheet
2. Create 3 tabs: **Bookings**, **Services**, **Users**
3. Add column headers as specified in [SCHEMA.md](SCHEMA.md)
4. Add sample services:
   ```
   ID | ServiceName | Duration (mins) | Price
   1  | 基礎保養     | 60              | 1000
   2  | 光療指甲     | 120             | 1800
   3  | 美睫服務     | 90              | 1500
   ```
5. Copy the Sheet ID from URL

### Step 2: Configure LINE (10 min)

1. Go to [LINE Developers Console](https://developers.line.biz/)
2. Create Messaging API Channel
3. Get **Channel Access Token**
4. Create LIFF App (Full size)
5. Copy **LIFF ID**

### Step 3: Deploy Apps Script (10 min)

1. Go to [Google Apps Script](https://script.google.com/)
2. Create new project
3. Copy `Code.gs` → Paste to Code.gs
4. Add HTML file: `index` → Copy `index.html` → Paste
5. Add HTML file: `admin` → Copy `admin.html` → Paste
6. Copy `appsscript.json` content → Replace appsscript.json
7. Deploy as Web App (Execute as: Me, Access: Anyone)
8. Copy **Web App URL**

### Step 4: Configure Properties (3 min)

In Apps Script, add Script Properties:

```
CHANNEL_ACCESS_TOKEN = [Your LINE Channel Access Token]
SHEET_ID = [Your Google Sheet ID]
LIFF_ID = [Your LIFF ID]
ADMIN_CALENDAR_ID = [Optional: Your Google Calendar ID]
```

### Step 5: Connect LINE (2 min)

1. Go back to LINE Developers Console
2. Edit LIFF App
3. Set Endpoint URL: `[Web App URL]?page=index`
4. Save

### Step 6: Test! (5 min)

1. Get LIFF URL from LINE Console
2. Open in LINE app
3. Submit a test booking
4. Open Admin: `[Web App URL]?page=admin`
5. Approve the booking
6. Check LINE notification

## 🔑 Essential URLs

After setup, bookmark these URLs:

| What | URL Format | Example |
|------|-----------|---------|
| **Admin Dashboard** | `[WebAppURL]?page=admin` | `https://script.google.com/.../exec?page=admin` |
| **Customer Form** | `https://liff.line.me/[LIFF_ID]` | `https://liff.line.me/1234567890-abcdefgh` |
| **Google Sheet** | Sheet URL | Your bookings database |
| **Apps Script** | Script URL | For code updates |

## 🎨 Customization Quick Tips

### Change Brand Colors

Edit in `index.html` and `admin.html`:
```css
background: linear-gradient(135deg, #27ACB2 0%, #1a8a8f 100%);
/* Change #27ACB2 to your brand color */
```

### Add New Service

In Google Sheet → Services tab:
```
7 | 新服務名稱 | 120 | 2000
```
Appears immediately in booking form!

### Modify Notification Colors

In `Code.gs`, find Flex Message functions and change:
```javascript
backgroundColor: '#27ACB2'  // Your color
```

### Change Reminder Time

Apps Script → Triggers → Edit `checkReminders` trigger → Change time

## 🐛 Troubleshooting Quick Fixes

| Problem | Quick Fix |
|---------|-----------|
| Can't access admin | Check Web App "Who has access" = "Anyone" |
| LIFF won't open | Must open in LINE app, not browser |
| No LINE notifications | Verify Channel Access Token is correct |
| Services not loading | Check Sheet name is exactly "Services" |
| Booking not saving | Check Sheet ID in Script Properties |

## 📱 Mobile App Access

### For Customers:
1. Add your LINE Official Account
2. Create Rich Menu with LIFF URL button
3. Or send LIFF URL in welcome message

### For Admins:
1. Bookmark admin URL on mobile
2. Add to home screen for quick access

## 🔒 Security Checklist

Before going live:

- [ ] Set Google Sheet sharing to "Restricted"
- [ ] Keep Channel Access Token secret
- [ ] Consider adding admin authentication
- [ ] Set up regular backups
- [ ] Enable 2FA on Google & LINE accounts
- [ ] Review execution logs weekly

## 📊 Success Metrics

Track these after launch:

- **Booking conversion rate**: Form views → Submissions
- **Approval time**: Time to approve bookings
- **Customer satisfaction**: Through follow-up
- **No-show rate**: Compare confirmed vs completed
- **Popular services**: Most booked services
- **Peak booking times**: When customers book

## 🎓 Learning Path

If you're new to the technologies:

1. **Week 1**: Basic setup, test with personal LINE account
2. **Week 2**: Customize UI, add your services
3. **Week 3**: Test with staff, gather feedback
4. **Week 4**: Soft launch with limited customers
5. **Week 5+**: Full launch, monitor and optimize

## 💡 Pro Tips

1. **Test thoroughly** before customer launch
2. **Keep backup** of Google Sheet weekly
3. **Monitor logs** first few weeks
4. **Document changes** you make
5. **Archive old bookings** monthly (6+ months)
6. **Update services** seasonally
7. **Train staff** on admin dashboard
8. **Set customer expectations** on response time
9. **Use notes field** for special requests
10. **Analyze data** monthly for insights

## 📞 Support Resources

### Official Documentation
- [Google Apps Script Docs](https://developers.google.com/apps-script)
- [LINE Developers Docs](https://developers.line.biz/)
- [LIFF Documentation](https://developers.line.biz/en/docs/liff/)

### Community
- [Apps Script Stack Overflow](https://stackoverflow.com/questions/tagged/google-apps-script)
- [LINE Developers Community](https://www.line-community.me/)

### Logs & Debugging
- Apps Script: View → Executions
- Browser: F12 → Console
- LINE: Developers Console → Logs

## 🎉 Next Steps After Setup

1. **Customize branding**: Colors, logos, text
2. **Add more services**: Update Services sheet
3. **Set up triggers**: Daily reminders
4. **Train team**: Show them admin dashboard
5. **Create rich menu**: In LINE Official Account
6. **Test workflows**: End-to-end testing
7. **Soft launch**: Test with friends/family
8. **Gather feedback**: Iterate and improve
9. **Full launch**: Promote to customers
10. **Monitor & optimize**: Track and improve

## 📈 Scaling Up

When you're ready to grow:

- Add multiple staff accounts with different permissions
- Implement payment integration
- Add SMS notifications as backup
- Create analytics dashboard
- Build mobile app version
- Add inventory management
- Implement waitlist feature
- Add customer reviews/ratings

## ✅ Pre-Launch Checklist

Before opening to customers:

- [ ] All 3 sheets created with correct headers
- [ ] Services populated with your actual services
- [ ] Apps Script deployed successfully
- [ ] Script Properties all set correctly
- [ ] LIFF endpoint URL configured
- [ ] Channel Access Token working
- [ ] Test booking submitted and approved
- [ ] LINE notification received
- [ ] Admin dashboard accessible
- [ ] Calendar sync working (if enabled)
- [ ] Daily reminder trigger set
- [ ] Staff trained on admin dashboard
- [ ] Backup procedure established
- [ ] Customer support plan ready

## 🎊 You're Ready!

Once you've completed the setup and testing:

1. Share LIFF URL with customers
2. Monitor bookings in admin dashboard
3. Respond to bookings promptly
4. Celebrate your automated booking system! 🎉

---

**Need Help?** Refer to the detailed documentation:
- Setup issues → [SETUP.md](SETUP.md)
- Deployment issues → [DEPLOYMENT.md](DEPLOYMENT.md)
- Database questions → [SCHEMA.md](SCHEMA.md)
- Usage questions → [USAGE.md](USAGE.md)

**Version**: 1.0.0 | **Last Updated**: December 2025
