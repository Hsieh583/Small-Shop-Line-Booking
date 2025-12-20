# Google Sheets Database Schema

This document describes the structure of the Google Sheets database for the LINE Beauty Booking System.

## Overview

The system uses Google Sheets as a database with three main tables (sheets):
1. **Bookings** - Stores all booking records
2. **Services** - Defines available services
3. **Users** - Tracks customer information and visit history

## Sheet 1: Bookings

Stores all customer booking information.

### Columns

| Column Name | Data Type | Description | Example | Required |
|------------|-----------|-------------|---------|----------|
| ID | String | Unique booking identifier (UUID) | `550e8400-e29b-41d4-a716-446655440000` | Yes |
| UserID | String | LINE User ID | `U1234567890abcdef` | Yes |
| Name | String | Customer name | `王小美` | Yes |
| Phone | String | Customer phone number | `0912345678` | Yes |
| Date | String | Booking date (YYYY-MM-DD) | `2025-12-12` | Yes |
| Time | String | Booking time (HH:MM) | `14:30` | Yes |
| Service | String | Service name | `光療指甲` | Yes |
| Status | String | Booking status (see Status Enum below) | `Pending` | Yes |
| CreatedAt | String | Timestamp when booking was created (ISO 8601) | `2025-12-10T10:30:00.000Z` | Yes |
| Note | String | Additional notes or requirements | `對紅色過敏` | No |

### Status Enum

- **Pending**: Booking submitted, waiting for approval
- **Confirmed**: Booking approved by admin
- **Completed**: Service has been completed
- **Cancelled**: Booking cancelled or rejected

### Sample Data

```
ID                                    | UserID              | Name   | Phone      | Date       | Time  | Service    | Status    | CreatedAt                    | Note
550e8400-e29b-41d4-a716-446655440000 | U1234567890abcdef  | 王小美  | 0912345678 | 2025-12-12 | 14:30 | 光療指甲   | Pending   | 2025-12-10T10:30:00.000Z    | 想要紅色
```

## Sheet 2: Services

Defines the services offered by the business.

### Columns

| Column Name | Data Type | Description | Example | Required |
|------------|-----------|-------------|---------|----------|
| ID | Number | Service ID | `1` | Yes |
| ServiceName | String | Name of the service | `基礎保養` | Yes |
| Duration (mins) | Number | Service duration in minutes | `60` | Yes |
| Price | Number | Service price in TWD | `1000` | Yes |

### Sample Data

```
ID | ServiceName | Duration (mins) | Price
1  | 基礎保養     | 60              | 1000
2  | 光療指甲     | 120             | 1800
3  | 美睫服務     | 90              | 1500
4  | 美容護膚     | 90              | 2000
5  | 指甲彩繪     | 150             | 2500
```

### Notes

- Services are displayed in the booking form dropdown
- Format shown to users: `{ServiceName} ({Duration}分鐘 / NT${Price})`
- Add or modify services directly in the sheet; changes appear immediately in the booking form

## Sheet 3: Users

Tracks customer information and visit history for CRM purposes.

### Columns

| Column Name | Data Type | Description | Example | Required |
|------------|-----------|-------------|---------|----------|
| UserID | String | LINE User ID (Primary Key) | `U1234567890abcdef` | Yes |
| DisplayName | String | Customer's LINE display name | `Mimi` | Yes |
| Phone | String | Customer phone number | `0912345678` | Yes |
| LastVisit | String | Date of last booking (YYYY-MM-DD) | `2025-10-01` | Yes |
| TotalVisits | Number | Total number of bookings | `5` | Yes |

### Sample Data

```
UserID              | DisplayName | Phone      | LastVisit  | TotalVisits
U1234567890abcdef  | Mimi        | 0912345678 | 2025-10-01 | 5
U9876543210fedcba  | Amy         | 0923456789 | 2025-11-15 | 3
```

### Notes

- Records are automatically created/updated when a customer makes a booking
- UserID is automatically captured from LINE LIFF
- TotalVisits increments with each new booking
- Use this data for customer relationship management and marketing

## Data Relationships

```
Bookings.UserID → Users.UserID (Many-to-One)
Bookings.Service → Services.ServiceName (Many-to-One)
```

## Data Validation Rules

### Bookings Sheet

- **ID**: Must be unique UUID
- **Phone**: Must be 10 digits starting with 09
- **Date**: Must be in YYYY-MM-DD format, cannot be in the past
- **Time**: Must be in HH:MM format (24-hour)
- **Status**: Must be one of: Pending, Confirmed, Completed, Cancelled

### Services Sheet

- **ID**: Must be unique positive integer
- **Duration (mins)**: Must be positive integer
- **Price**: Must be positive number

### Users Sheet

- **UserID**: Must be unique LINE User ID format
- **TotalVisits**: Must be non-negative integer

## Indexing and Performance

Since Google Sheets doesn't support traditional database indexes, consider these best practices:

1. **Keep UserID in column A** of Users sheet for faster lookups
2. **Keep ID in column A** of Bookings sheet for faster lookups
3. **Limit historical data**: Archive old bookings (over 6 months) to a separate sheet
4. **Use filters**: Utilize Google Sheets built-in filters for common queries

## Backup and Maintenance

### Regular Backups

1. **Automated**: Use Google Drive's version history
2. **Manual**: Export sheets weekly as CSV or Excel
3. **Archive**: Move completed bookings older than 6 months to an archive sheet

### Data Cleanup

1. **Monthly**: Review and archive old bookings
2. **Quarterly**: Clean up cancelled bookings
3. **Yearly**: Export full data backup

### Data Integrity Checks

Run these checks periodically:

1. No duplicate IDs in Bookings
2. All UserIDs in Bookings exist in Users
3. All Services in Bookings exist in Services
4. No future dates in CreatedAt or LastVisit
5. TotalVisits matches actual booking count per user

## Migration and Upgrades

If you need to add new columns:

1. **Always add new columns to the right** (after existing columns)
2. Update the Google Apps Script code to handle new columns
3. Provide default values for existing rows
4. Document changes in this file

### Example: Adding a "PaymentStatus" Column

1. Add "PaymentStatus" column after "Note" in Bookings sheet
2. Set default value "Unpaid" for all existing rows
3. Update `createBooking()` function in Code.gs
4. Update admin dashboard to display payment status

## Troubleshooting

### Common Issues

**Issue**: Data not saving
- Check: Sheet permissions (script must have edit access)
- Check: Sheet names match exactly (case-sensitive)
- Check: SHEET_ID in Script Properties is correct

**Issue**: Services not loading in form
- Check: Services sheet exists and has data
- Check: Column headers match exactly: ID, ServiceName, Duration (mins), Price
- Check: No empty rows between data

**Issue**: User records not updating
- Check: UserID format is correct
- Check: Users sheet exists
- Check: Column headers match exactly

## Security Considerations

1. **Access Control**: Set appropriate sharing permissions on the Google Sheet
2. **Sensitive Data**: Consider what data to store (avoid sensitive medical information)
3. **Audit Trail**: Use Google Sheets version history to track changes
4. **Data Privacy**: Comply with data protection regulations (GDPR, PDPA, etc.)

## Additional Resources

- [Google Sheets API Documentation](https://developers.google.com/sheets/api)
- [Google Apps Script SpreadsheetApp Class](https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app)
- [Data Validation in Google Sheets](https://support.google.com/docs/answer/186103)
