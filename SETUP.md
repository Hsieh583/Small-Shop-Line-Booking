# Setup Instructions for LINE Beauty Booking System

This document provides step-by-step instructions for setting up and deploying the LINE Beauty Booking System.

## Prerequisites

1. **Google Account**: Required for Google Apps Script and Google Sheets
2. **LINE Developers Account**: Required for LINE Messaging API and LIFF
3. **LINE Official Account**: For sending messages to customers

## Step 1: Create Google Sheet Database

1. Go to [Google Sheets](https://sheets.google.com) and create a new spreadsheet
2. Name it "Beauty Booking System Database" (or any name you prefer)
3. Create three sheets/tabs with the following structure:

### Sheet 1: Bookings
Create columns with these headers (in Row 1):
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

### Sheet 2: Services
Create columns with these headers (in Row 1):
- ID
- ServiceName
- Duration (mins)
- Price

Add sample service data (starting from Row 2):
| ID | ServiceName | Duration (mins) | Price |
|----|-------------|-----------------|-------|
| 1  | 基礎保養     | 60              | 1000  |
| 2  | 光療指甲     | 120             | 1800  |
| 3  | 美睫服務     | 90              | 1500  |

### Sheet 3: Users
Create columns with these headers (in Row 1):
- UserID
- DisplayName
- Phone
- LastVisit
- TotalVisits

4. **Important**: Copy the Spreadsheet ID from the URL
   - URL format: `https://docs.google.com/spreadsheets/d/{SPREADSHEET_ID}/edit`
   - Save this ID for later use

## Step 2: Set Up LINE Developers Account

### 2.1 Create LINE Provider and Channel

1. Go to [LINE Developers Console](https://developers.line.biz/)
2. Log in with your LINE account
3. Create a new provider (or select existing one)
4. Create a new "Messaging API" channel
5. Fill in required information:
   - Channel name: Your shop name
   - Channel description: Beauty booking system
   - Category: Select appropriate category

### 2.2 Get Channel Access Token

1. Go to your channel's "Messaging API" tab
2. Scroll down to "Channel access token"
3. Click "Issue" to generate a long-lived access token
4. **Important**: Copy this token and save it securely

### 2.3 Configure Webhook (will be set later after deploying Google Apps Script)

1. In the "Messaging API" tab, find the "Webhook settings" section
2. Keep this page open - you'll return here after deploying the Apps Script

## Step 3: Create LIFF App

1. In your LINE channel settings, go to the "LIFF" tab
2. Click "Add" to create a new LIFF app
3. Configure LIFF app:
   - Name: "線上預約" (or your preferred name)
   - Size: Full
   - Endpoint URL: (will be set after deploying Google Apps Script)
   - Scope: Check `profile` and `openid`
4. Click "Add"
5. **Important**: Copy the LIFF ID (format: `{LIFF_ID}`)

## Step 4: Deploy Google Apps Script

### 4.1 Create Apps Script Project

1. Go to [Google Apps Script](https://script.google.com/)
2. Click "New project"
3. Name your project (e.g., "Beauty Booking Backend")

### 4.2 Add Code Files

1. In the Apps Script editor, you'll see `Code.gs` by default
2. Delete the default code and paste the contents from `Code.gs` file
3. Add HTML files:
   - Click the "+" icon next to "Files"
   - Select "HTML"
   - Name it `index`
   - Paste the contents from `index.html`
   - Repeat for `admin` (paste contents from `admin.html`)

### 4.3 Configure Script Properties

1. In the Apps Script editor, click the gear icon (⚙️) on the left sidebar for "Project Settings"
2. Scroll down to "Script Properties"
3. Click "Add script property" and add the following properties:

| Property | Value |
|----------|-------|
| CHANNEL_ACCESS_TOKEN | Your LINE Channel Access Token from Step 2.2 |
| SHEET_ID | Your Google Sheets Spreadsheet ID from Step 1 |
| LIFF_ID | Your LIFF ID from Step 3 |
| ADMIN_CALENDAR_ID | (Optional) Your Google Calendar ID for syncing bookings |

To get your Google Calendar ID:
- Go to Google Calendar
- Click settings for the calendar you want to use
- Scroll down to find "Calendar ID" (format: `xxx@group.calendar.google.com`)

### 4.4 Deploy as Web App

1. Click "Deploy" > "New deployment"
2. Click the gear icon and select "Web app"
3. Configure deployment:
   - Description: "Production deployment" (or any description)
   - Execute as: "Me"
   - Who has access: "Anyone" (required for LIFF and external access)
4. Click "Deploy"
5. Authorize the app when prompted
6. **Important**: Copy the Web App URL (format: `https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec`)

## Step 5: Complete LINE Configuration

### 5.1 Update LIFF Endpoint URL

1. Return to LINE Developers Console > Your Channel > LIFF tab
2. Edit your LIFF app
3. Set Endpoint URL to: `{WEB_APP_URL}?page=index`
   - Replace `{WEB_APP_URL}` with your Apps Script Web App URL from Step 4.4
4. Save changes

### 5.2 Set Webhook URL (Optional for future features)

1. Go to your LINE channel's "Messaging API" tab
2. Find "Webhook settings"
3. Set Webhook URL to your Apps Script Web App URL
4. Enable "Use webhook"
5. Verify the webhook (should show success)

## Step 6: Configure Automated Reminders (Optional)

To send automated reminders for tomorrow's bookings:

1. In your Google Apps Script project, click the clock icon (⏰) on the left sidebar for "Triggers"
2. Click "Add Trigger"
3. Configure trigger:
   - Choose function: `checkReminders`
   - Choose event source: "Time-driven"
   - Select type of time based trigger: "Day timer"
   - Select time of day: "9am to 10am" (or your preferred time)
4. Click "Save"

## Step 7: Access Your Applications

### Customer Booking Form (LIFF)
- URL: Open LIFF app through LINE
- Share the LIFF URL with customers via your LINE Official Account

To get the LIFF URL:
1. Go to LINE Developers Console > Your Channel > LIFF tab
2. Copy the LIFF URL (format: `https://liff.line.me/{LIFF_ID}`)

### Admin Dashboard
- URL: `{WEB_APP_URL}?page=admin`
- Replace `{WEB_APP_URL}` with your Apps Script Web App URL
- Bookmark this URL for easy access

## Testing the System

### Test Booking Flow

1. Open the LIFF URL in LINE app
2. Fill in the booking form
3. Submit the booking
4. Check the "Bookings" sheet in Google Sheets - your booking should appear
5. Open the Admin Dashboard
6. Approve or reject the booking
7. Check if LINE notification was sent (requires Channel Access Token to be configured)

### Test Admin Functions

1. Open Admin Dashboard
2. Filter bookings by status
3. Try approving a pending booking
4. Try rescheduling a booking
5. Check the Google Sheet for updated values

## Troubleshooting

### Issue: "Script function not found: doGet"
- Solution: Make sure you've saved all code in the Apps Script editor

### Issue: "Authorization required"
- Solution: Run any function once in the Apps Script editor to authorize the script

### Issue: "Cannot read property of undefined"
- Solution: Check that all Script Properties are set correctly

### Issue: LINE notification not sent
- Solution: 
  1. Verify Channel Access Token is correct
  2. Check Apps Script execution logs (View > Executions)
  3. Ensure the UserID is valid

### Issue: LIFF initialization failed
- Solution:
  1. Check LIFF_ID in Script Properties
  2. Verify LIFF Endpoint URL is correct
  3. Make sure LIFF app is in the same channel as the Messaging API

## Security Considerations

1. **Script Properties**: Never commit Script Properties values to version control
2. **Access Control**: Consider adding authentication to the Admin Dashboard
3. **Data Privacy**: Ensure compliance with data protection regulations
4. **Token Security**: Keep your Channel Access Token secret

## Maintenance

### Updating the Code

1. Make changes in the Apps Script editor
2. Click "Deploy" > "Manage deployments"
3. Click the pencil icon to edit the current deployment
4. Select "New version"
5. Click "Deploy"

### Backing Up Data

1. Regularly export your Google Sheets data
2. File > Download > CSV or Excel format
3. Store backups securely

### Monitoring

1. Check Apps Script execution logs regularly
2. Monitor Google Sheets for data integrity
3. Test LIFF and Admin Dashboard periodically

## Support

For issues or questions:
1. Check Google Apps Script documentation: https://developers.google.com/apps-script
2. Check LINE Developers documentation: https://developers.line.biz/
3. Review the Apps Script execution logs for error details

## Next Steps

After setup, consider:
1. Customizing the UI/UX to match your brand
2. Adding more service options
3. Implementing customer history tracking
4. Adding payment integration
5. Creating reports and analytics
