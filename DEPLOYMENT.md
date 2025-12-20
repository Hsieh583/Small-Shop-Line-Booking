# Google Apps Script Deployment Guide

This guide provides detailed instructions for deploying the LINE Beauty Booking System to Google Apps Script.

## Prerequisites

- Google Account
- LINE Developers Account (with Messaging API channel and LIFF app configured)
- Google Sheet prepared with proper schema (see SCHEMA.md)

## Deployment Methods

There are two ways to deploy this project to Google Apps Script:

1. **Manual Deployment** (Recommended for beginners)
2. **Automated Deployment using clasp** (For developers)

---

## Method 1: Manual Deployment

### Step 1: Create Apps Script Project

1. Go to [Google Apps Script](https://script.google.com/)
2. Click **"New project"**
3. Click on "Untitled project" at the top and rename it (e.g., "LINE Beauty Booking System")

### Step 2: Add Main Code File

1. In the editor, you should see `Code.gs` by default
2. Delete any default code
3. Open the `Code.gs` file from this repository
4. Copy all the code
5. Paste it into the Apps Script editor

### Step 3: Add HTML Files

#### Add index.html (Customer Booking Form)

1. Click the **"+"** icon next to "Files" in the left sidebar
2. Select **"HTML"**
3. Name it: `index`
4. Open the `index.html` file from this repository
5. Copy all the code
6. Paste it into the HTML file in Apps Script
7. Click **Save** (Ctrl+S or Cmd+S)

#### Add admin.html (Admin Dashboard)

1. Click the **"+"** icon again
2. Select **"HTML"**
3. Name it: `admin`
4. Open the `admin.html` file from this repository
5. Copy all the code
6. Paste it into the HTML file in Apps Script
7. Click **Save**

### Step 4: Add appsscript.json Configuration

1. Click the gear icon (⚙️) in the left sidebar (Project Settings)
2. Check the box: **"Show 'appsscript.json' manifest file in editor"**
3. Go back to the editor (click **"<>"** icon in left sidebar)
4. You should now see `appsscript.json` in the files list
5. Click on it
6. Replace its contents with the code from `appsscript.json` in this repository
7. Click **Save**

### Step 5: Configure Script Properties

1. Click the gear icon (⚙️) for **"Project Settings"**
2. Scroll down to **"Script Properties"**
3. Click **"Add script property"**
4. Add the following properties one by one:

| Property | Value | How to Get |
|----------|-------|------------|
| `CHANNEL_ACCESS_TOKEN` | Your LINE Channel Access Token | LINE Developers Console > Your Channel > Messaging API > Channel access token |
| `SHEET_ID` | Your Google Sheets ID | From the Google Sheets URL: `https://docs.google.com/spreadsheets/d/[SHEET_ID]/edit` |
| `LIFF_ID` | Your LIFF ID | LINE Developers Console > Your Channel > LIFF > LIFF ID |
| `ADMIN_CALENDAR_ID` | Your Google Calendar ID (optional) | Google Calendar > Settings > Calendar settings > Calendar ID |

**Important**: Click **"Save script properties"** after adding all properties.

### Step 6: Test the Script

Before deploying, test that the script works:

1. In the code editor, select the `doGet` function from the dropdown menu
2. Click **Run** (▶️ button)
3. The first time you run it, you'll be asked to authorize the script:
   - Click **"Review Permissions"**
   - Choose your Google account
   - Click **"Advanced"** and then **"Go to [Your Project Name] (unsafe)"**
   - Click **"Allow"**
4. After authorization, check the **Execution log** at the bottom (you may see "Execution completed" or similar)

### Step 7: Deploy as Web App

1. Click **"Deploy"** > **"New deployment"**
2. Click the **gear icon** (⚙️) next to "Select type"
3. Select **"Web app"**
4. Configure the deployment:
   - **Description**: Enter a description (e.g., "Production v1")
   - **Execute as**: Select **"Me ([your email])"**
   - **Who has access**: Select **"Anyone"**
     - This is required for LIFF and external access
     - The app is still secure because only authorized LINE users can access it
5. Click **"Deploy"**
6. Copy the **Web App URL** (it looks like: `https://script.google.com/macros/s/[DEPLOYMENT_ID]/exec`)
7. Save this URL - you'll need it for LINE configuration

### Step 8: Update LINE Configuration

#### Update LIFF Endpoint URL

1. Go to [LINE Developers Console](https://developers.line.biz/)
2. Select your channel
3. Go to **LIFF** tab
4. Click **Edit** on your LIFF app
5. Set **Endpoint URL** to: `[YOUR_WEB_APP_URL]?page=index`
   - Replace `[YOUR_WEB_APP_URL]` with the URL from Step 7
   - Example: `https://script.google.com/macros/s/ABC123/exec?page=index`
6. Click **Update**

#### Set Webhook URL (Optional)

1. Go to **Messaging API** tab
2. In **Webhook settings**, click **Edit**
3. Set **Webhook URL** to: `[YOUR_WEB_APP_URL]`
4. Enable **"Use webhook"**
5. Click **Update**
6. Click **Verify** to test the webhook

### Step 9: Test the Deployment

#### Test Customer Booking Form

1. Get your LIFF URL from LINE Developers Console > LIFF tab
   - Format: `https://liff.line.me/[LIFF_ID]`
2. Open this URL in the LINE app on your phone
3. Fill out and submit a test booking
4. Check your Google Sheet - a new row should appear in the Bookings tab

#### Test Admin Dashboard

1. Open: `[YOUR_WEB_APP_URL]?page=admin` in a web browser
2. You should see your test booking
3. Try approving or rejecting it
4. Check that the status updates in Google Sheet

---

## Method 2: Automated Deployment with clasp

### Prerequisites for clasp

- Node.js installed (v12 or higher)
- npm or yarn installed

### Step 1: Install clasp

```bash
npm install -g @google/clasp
```

### Step 2: Login to Google Account

```bash
clasp login
```

This will open a browser window. Log in with your Google account and grant permissions.

### Step 3: Clone This Repository

```bash
git clone https://github.com/Hsieh583/Small-Shop-Line-Booking.git
cd Small-Shop-Line-Booking
```

### Step 4: Create Apps Script Project

```bash
clasp create --title "LINE Beauty Booking System" --type webapp
```

This creates a `.clasp.json` file with your project information.

### Step 5: Push Code to Apps Script

```bash
clasp push
```

This uploads all `.gs`, `.html`, and `appsscript.json` files to Google Apps Script.

### Step 6: Configure Script Properties

Since clasp doesn't support script properties directly, you need to:

1. Open the project in the browser:
   ```bash
   clasp open
   ```
2. Follow Steps 5-9 from Method 1 (Manual Deployment)

### Step 7: Deploy

```bash
clasp deploy --description "Production v1"
```

This creates a new deployment and returns the deployment ID.

### Step 8: Get Web App URL

```bash
clasp deployments
```

This lists all deployments with their URLs.

---

## Post-Deployment Configuration

### Set Up Time-Driven Trigger for Reminders

1. In Apps Script editor, click the clock icon (⏰) on the left sidebar
2. Click **"Add Trigger"**
3. Configure:
   - Function: `checkReminders`
   - Event source: **"Time-driven"**
   - Type: **"Day timer"**
   - Time of day: **"9am to 10am"** (or your preference)
4. Click **"Save"**

### Configure Google Calendar (Optional)

If you want bookings to sync to Google Calendar:

1. Get your Calendar ID:
   - Go to Google Calendar
   - Click settings (gear icon)
   - Select the calendar you want to use
   - Scroll down to "Integrate calendar"
   - Copy the **Calendar ID**
2. Add it to Script Properties as `ADMIN_CALENDAR_ID`

---

## Updating the Deployment

### For Manual Updates

1. Make changes in the Apps Script editor
2. Click **"Deploy"** > **"Manage deployments"**
3. Click the pencil icon (✏️) next to your active deployment
4. Click **"Version"** dropdown and select **"New version"**
5. Add a description of changes
6. Click **"Deploy"**

**Note**: The Web App URL remains the same, so you don't need to update LINE configuration.

### For clasp Updates

1. Make changes to your local files
2. Push updates:
   ```bash
   clasp push
   ```
3. Create a new deployment:
   ```bash
   clasp deploy --description "Version 2 - Added new features"
   ```

---

## Troubleshooting

### Error: "Authorization required"

**Solution**: Run any function once in the Apps Script editor to authorize the script.

### Error: "Cannot find function doGet"

**Solution**: Make sure you've saved the `Code.gs` file with all the code.

### Error: "Access denied"

**Solution**: 
1. Check that "Who has access" is set to "Anyone"
2. Make sure you've authorized the script
3. Try accessing the URL in an incognito/private browser window

### Error: "Script properties not found"

**Solution**: 
1. Verify all four required properties are set
2. Check that property names match exactly (case-sensitive)
3. Ensure there are no extra spaces in values

### LIFF Error: "LIFF initialization failed"

**Solution**:
1. Check that LIFF_ID in Script Properties matches your LIFF app
2. Verify the LIFF Endpoint URL is correct
3. Make sure you're opening the LIFF URL in the LINE app, not a regular browser

### Webhook Verification Failed

**Solution**:
1. Check that the Web App URL is correct
2. Ensure "Execute as" is set to "Me" and "Who has access" is "Anyone"
3. Wait a few minutes after deployment and try again

---

## Best Practices

### Version Control

1. Use meaningful deployment descriptions
2. Keep a changelog of updates
3. Test in a separate test environment before deploying to production

### Security

1. Never commit Script Properties values to Git
2. Use different deployments for development and production
3. Regularly rotate your LINE Channel Access Token

### Performance

1. Don't call external APIs synchronously in doGet() if possible
2. Cache frequently accessed data
3. Archive old bookings to keep the sheet size manageable

### Monitoring

1. Check the Apps Script execution logs regularly:
   - Click "Executions" (⏱️) in the left sidebar
2. Set up error notifications:
   - Project Settings > Enable error notifications

---

## Additional Resources

- [Google Apps Script Documentation](https://developers.google.com/apps-script)
- [clasp Documentation](https://github.com/google/clasp)
- [LINE Developers Documentation](https://developers.line.biz/)
- [LIFF Documentation](https://developers.line.biz/en/docs/liff/)

---

## Support

If you encounter issues:

1. Check the Apps Script execution logs
2. Review the browser console for JavaScript errors (F12)
3. Verify all configuration values are correct
4. Check that Google Sheets has the correct structure
5. Test each component individually (form, admin, LINE notifications)
