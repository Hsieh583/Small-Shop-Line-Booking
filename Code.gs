/**
 * LINE Beauty Booking System - Main Backend Script
 * Google Apps Script for handling bookings, LINE integration, and calendar management
 */

// ==================== Configuration ====================
// These should be set in Script Properties or a separate config file
function getConfig() {
  const scriptProperties = PropertiesService.getScriptProperties();
  return {
    CHANNEL_ACCESS_TOKEN: scriptProperties.getProperty('CHANNEL_ACCESS_TOKEN') || '',
    SHEET_ID: scriptProperties.getProperty('SHEET_ID') || '',
    LIFF_ID: scriptProperties.getProperty('LIFF_ID') || '',
    ADMIN_CALENDAR_ID: scriptProperties.getProperty('ADMIN_CALENDAR_ID') || ''
  };
}

// ==================== HTTP Handlers ====================

/**
 * Serves HTML pages (LIFF booking form or admin dashboard)
 */
function doGet(e) {
  const page = e.parameter.page || 'index';
  
  if (page === 'admin') {
    return HtmlService.createHtmlOutputFromFile('admin')
      .setTitle('管理後台 - 預約管理')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }
  
  // Default to booking form
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('線上預約')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Handles POST requests from LIFF form and admin actions
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    
    switch(action) {
      case 'createBooking':
        return createBooking(data);
      case 'getBookings':
        return getBookings(data);
      case 'updateBookingStatus':
        return updateBookingStatus(data);
      case 'rescheduleBooking':
        return rescheduleBooking(data);
      case 'getServices':
        return getServices();
      default:
        return createResponse(false, 'Invalid action');
    }
  } catch (error) {
    Logger.log('doPost Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

// ==================== Booking Operations ====================

/**
 * Creates a new booking from customer submission
 */
function createBooking(data) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      throw new Error('Bookings sheet not found');
    }
    
    // Generate UUID for booking
    const bookingId = Utilities.getUuid();
    const timestamp = new Date().toISOString();
    
    // Append booking data
    sheet.appendRow([
      bookingId,
      data.userId,
      data.name,
      data.phone,
      data.date,
      data.time,
      data.service,
      'Pending',
      timestamp,
      data.note || ''
    ]);
    
    // Update or create user record
    updateUserRecord(data.userId, data.displayName, data.phone);
    
    return createResponse(true, '預約申請已送出，等待設計師確認', { bookingId: bookingId });
  } catch (error) {
    Logger.log('createBooking Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

/**
 * Retrieves bookings (filtered by status if provided)
 */
function getBookings(data) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      throw new Error('Bookings sheet not found');
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    const headers = values[0];
    const bookings = [];
    
    // Skip header row
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const booking = {};
      
      headers.forEach((header, index) => {
        booking[header] = row[index];
      });
      
      // Filter by status if provided
      if (!data.status || booking.Status === data.status) {
        booking.rowIndex = i + 1; // Store row index for updates
        bookings.push(booking);
      }
    }
    
    return createResponse(true, 'Bookings retrieved', { bookings: bookings });
  } catch (error) {
    Logger.log('getBookings Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

/**
 * Updates booking status (Approve/Reject)
 */
function updateBookingStatus(data) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      throw new Error('Bookings sheet not found');
    }
    
    const bookingId = data.bookingId;
    const newStatus = data.status; // 'Confirmed' or 'Cancelled'
    
    // Find booking by ID
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    let bookingRow = null;
    let rowIndex = -1;
    
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === bookingId) {
        bookingRow = values[i];
        rowIndex = i + 1;
        break;
      }
    }
    
    if (!bookingRow) {
      throw new Error('Booking not found');
    }
    
    // Update status
    sheet.getRange(rowIndex, 8).setValue(newStatus); // Column 8 is Status
    
    // Send LINE notification
    const userId = bookingRow[1];
    const name = bookingRow[2];
    const date = bookingRow[4];
    const time = bookingRow[5];
    const service = bookingRow[6];
    
    if (newStatus === 'Confirmed') {
      sendConfirmationMessage(userId, name, date, time, service);
      
      // Sync to Google Calendar if configured
      if (config.ADMIN_CALENDAR_ID) {
        syncToCalendar(bookingId, name, date, time, service);
      }
    } else if (newStatus === 'Cancelled') {
      sendCancellationMessage(userId, name, date, time, service);
    }
    
    return createResponse(true, 'Status updated successfully');
  } catch (error) {
    Logger.log('updateBookingStatus Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

/**
 * Reschedules a booking to a new date/time
 */
function rescheduleBooking(data) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      throw new Error('Bookings sheet not found');
    }
    
    const bookingId = data.bookingId;
    const newDate = data.newDate;
    const newTime = data.newTime;
    
    // Find booking by ID
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    let bookingRow = null;
    let rowIndex = -1;
    
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === bookingId) {
        bookingRow = values[i];
        rowIndex = i + 1;
        break;
      }
    }
    
    if (!bookingRow) {
      throw new Error('Booking not found');
    }
    
    const oldDate = bookingRow[4];
    const oldTime = bookingRow[5];
    
    // Update date and time
    sheet.getRange(rowIndex, 5).setValue(newDate); // Column 5 is Date
    sheet.getRange(rowIndex, 6).setValue(newTime); // Column 6 is Time
    
    // Send reschedule notification
    const userId = bookingRow[1];
    const name = bookingRow[2];
    const service = bookingRow[6];
    
    sendRescheduleMessage(userId, name, oldDate, oldTime, newDate, newTime, service);
    
    return createResponse(true, 'Booking rescheduled successfully');
  } catch (error) {
    Logger.log('rescheduleBooking Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

/**
 * Gets list of available services
 */
function getServices() {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Services');
    
    if (!sheet) {
      throw new Error('Services sheet not found');
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    const services = [];
    
    // Skip header row
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      services.push({
        id: row[0],
        name: row[1],
        duration: row[2],
        price: row[3]
      });
    }
    
    return createResponse(true, 'Services retrieved', { services: services });
  } catch (error) {
    Logger.log('getServices Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

// ==================== User Management ====================

/**
 * Updates or creates user record in Users sheet
 */
function updateUserRecord(userId, displayName, phone) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Users');
    
    if (!sheet) {
      return; // Skip if Users sheet doesn't exist
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    let userRow = null;
    let rowIndex = -1;
    
    // Find existing user
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === userId) {
        userRow = values[i];
        rowIndex = i + 1;
        break;
      }
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    if (userRow) {
      // Update existing user
      const totalVisits = (userRow[4] || 0) + 1;
      sheet.getRange(rowIndex, 2).setValue(displayName); // DisplayName
      sheet.getRange(rowIndex, 3).setValue(phone); // Phone
      sheet.getRange(rowIndex, 4).setValue(today); // LastVisit
      sheet.getRange(rowIndex, 5).setValue(totalVisits); // TotalVisits
    } else {
      // Create new user
      sheet.appendRow([userId, displayName, phone, today, 1]);
    }
  } catch (error) {
    Logger.log('updateUserRecord Error: ' + error.toString());
  }
}

// ==================== Google Calendar Integration ====================

/**
 * Syncs confirmed booking to Google Calendar
 */
function syncToCalendar(bookingId, name, date, time, service) {
  try {
    const config = getConfig();
    
    if (!config.ADMIN_CALENDAR_ID) {
      return; // Skip if calendar not configured
    }
    
    const calendar = CalendarApp.getCalendarById(config.ADMIN_CALENDAR_ID);
    
    if (!calendar) {
      Logger.log('Calendar not found: ' + config.ADMIN_CALENDAR_ID);
      return;
    }
    
    // Parse date and time
    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = time.split(':').map(Number);
    
    const startDate = new Date(year, month - 1, day, hour, minute);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour default
    
    const title = `${service} - ${name}`;
    const description = `預約ID: ${bookingId}\n客戶: ${name}\n服務: ${service}`;
    
    calendar.createEvent(title, startDate, endDate, { description: description });
    
    Logger.log('Event created in calendar for booking: ' + bookingId);
  } catch (error) {
    Logger.log('syncToCalendar Error: ' + error.toString());
  }
}

// ==================== LINE Messaging ====================

/**
 * Sends a LINE push message using Flex Message format
 */
function pushLineMessage(userId, flexMessage) {
  try {
    const config = getConfig();
    
    if (!config.CHANNEL_ACCESS_TOKEN) {
      Logger.log('LINE Channel Access Token not configured');
      return;
    }
    
    const url = 'https://api.line.me/v2/bot/message/push';
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + config.CHANNEL_ACCESS_TOKEN
    };
    
    const payload = {
      to: userId,
      messages: [flexMessage]
    };
    
    const options = {
      method: 'post',
      headers: headers,
      payload: JSON.stringify(payload)
    };
    
    const response = UrlFetchApp.fetch(url, options);
    Logger.log('LINE message sent to: ' + userId);
    
    return response;
  } catch (error) {
    Logger.log('pushLineMessage Error: ' + error.toString());
  }
}

/**
 * Sends confirmation message with Flex Message
 */
function sendConfirmationMessage(userId, name, date, time, service) {
  const flexMessage = {
    type: 'flex',
    altText: '預約確認通知',
    contents: {
      type: 'bubble',
      hero: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '✅ 預約確認',
            weight: 'bold',
            size: 'xl',
            color: '#FFFFFF'
          }
        ],
        backgroundColor: '#27ACB2',
        paddingAll: '20px'
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '您的預約已確認！',
            weight: 'bold',
            size: 'lg',
            margin: 'md'
          },
          {
            type: 'separator',
            margin: 'lg'
          },
          {
            type: 'box',
            layout: 'vertical',
            margin: 'lg',
            spacing: 'sm',
            contents: [
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '姓名',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: name,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              },
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '日期',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: date,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              },
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '時間',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: time,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              },
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '服務',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: service,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              }
            ]
          }
        ]
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: [
          {
            type: 'text',
            text: '期待您的光臨！',
            color: '#aaaaaa',
            size: 'xs',
            align: 'center'
          }
        ],
        flex: 0
      }
    }
  };
  
  pushLineMessage(userId, flexMessage);
}

/**
 * Sends cancellation message
 */
function sendCancellationMessage(userId, name, date, time, service) {
  const flexMessage = {
    type: 'flex',
    altText: '預約取消通知',
    contents: {
      type: 'bubble',
      hero: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '❌ 預約已取消',
            weight: 'bold',
            size: 'xl',
            color: '#FFFFFF'
          }
        ],
        backgroundColor: '#FF6B6B',
        paddingAll: '20px'
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '您的預約已被取消',
            weight: 'bold',
            size: 'lg',
            margin: 'md'
          },
          {
            type: 'separator',
            margin: 'lg'
          },
          {
            type: 'box',
            layout: 'vertical',
            margin: 'lg',
            spacing: 'sm',
            contents: [
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '日期',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: date,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              },
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '時間',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: time,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              },
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '服務',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: service,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  };
  
  pushLineMessage(userId, flexMessage);
}

/**
 * Sends reschedule notification
 */
function sendRescheduleMessage(userId, name, oldDate, oldTime, newDate, newTime, service) {
  const flexMessage = {
    type: 'flex',
    altText: '預約變更通知',
    contents: {
      type: 'bubble',
      hero: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '🔄 預約變更',
            weight: 'bold',
            size: 'xl',
            color: '#FFFFFF'
          }
        ],
        backgroundColor: '#FFA500',
        paddingAll: '20px'
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '您的預約時間已變更',
            weight: 'bold',
            size: 'lg',
            margin: 'md'
          },
          {
            type: 'separator',
            margin: 'lg'
          },
          {
            type: 'box',
            layout: 'vertical',
            margin: 'lg',
            spacing: 'sm',
            contents: [
              {
                type: 'text',
                text: '原定時間',
                weight: 'bold',
                color: '#aaaaaa',
                size: 'sm'
              },
              {
                type: 'text',
                text: `${oldDate} ${oldTime}`,
                size: 'sm',
                color: '#666666',
                decoration: 'line-through'
              },
              {
                type: 'separator',
                margin: 'md'
              },
              {
                type: 'text',
                text: '新時間',
                weight: 'bold',
                color: '#27ACB2',
                size: 'sm',
                margin: 'md'
              },
              {
                type: 'text',
                text: `${newDate} ${newTime}`,
                size: 'md',
                color: '#27ACB2',
                weight: 'bold'
              },
              {
                type: 'separator',
                margin: 'md'
              },
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                margin: 'md',
                contents: [
                  {
                    type: 'text',
                    text: '服務',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: service,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              }
            ]
          }
        ]
      }
    }
  };
  
  pushLineMessage(userId, flexMessage);
}

// ==================== Automated Reminders ====================

/**
 * Checks for bookings tomorrow and sends reminders
 * This function should be set up as a time-driven trigger (e.g., daily at 9:00 AM)
 */
function checkReminders() {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      Logger.log('Bookings sheet not found');
      return;
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    // Calculate tomorrow's date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    // Check each booking
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const bookingDate = row[4]; // Date column
      const status = row[7]; // Status column
      
      // Convert date to string format for comparison
      let dateStr = bookingDate;
      if (bookingDate instanceof Date) {
        dateStr = bookingDate.toISOString().split('T')[0];
      } else if (typeof bookingDate === 'string' && bookingDate.includes('/')) {
        // Handle MM/DD/YYYY format
        const parts = bookingDate.split('/');
        dateStr = `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
      }
      
      // Send reminder if booking is tomorrow and confirmed
      if (dateStr === tomorrowStr && status === 'Confirmed') {
        const userId = row[1];
        const name = row[2];
        const time = row[5];
        const service = row[6];
        
        sendReminderMessage(userId, name, tomorrowStr, time, service);
      }
    }
    
    Logger.log('Reminder check completed for: ' + tomorrowStr);
  } catch (error) {
    Logger.log('checkReminders Error: ' + error.toString());
  }
}

/**
 * Sends reminder message
 */
function sendReminderMessage(userId, name, date, time, service) {
  const flexMessage = {
    type: 'flex',
    altText: '預約提醒',
    contents: {
      type: 'bubble',
      hero: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: '⏰ 預約提醒',
            weight: 'bold',
            size: 'xl',
            color: '#FFFFFF'
          }
        ],
        backgroundColor: '#FFD700',
        paddingAll: '20px'
      },
      body: {
        type: 'box',
        layout: 'vertical',
        contents: [
          {
            type: 'text',
            text: `提醒您，明天 ${time} 有預約喔！`,
            weight: 'bold',
            size: 'lg',
            margin: 'md',
            wrap: true
          },
          {
            type: 'separator',
            margin: 'lg'
          },
          {
            type: 'box',
            layout: 'vertical',
            margin: 'lg',
            spacing: 'sm',
            contents: [
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '日期',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: date,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              },
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '時間',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: time,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              },
              {
                type: 'box',
                layout: 'baseline',
                spacing: 'sm',
                contents: [
                  {
                    type: 'text',
                    text: '服務',
                    color: '#aaaaaa',
                    size: 'sm',
                    flex: 2
                  },
                  {
                    type: 'text',
                    text: service,
                    wrap: true,
                    color: '#666666',
                    size: 'sm',
                    flex: 5
                  }
                ]
              }
            ]
          }
        ]
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        spacing: 'sm',
        contents: [
          {
            type: 'text',
            text: '期待您的光臨！',
            color: '#aaaaaa',
            size: 'xs',
            align: 'center'
          }
        ],
        flex: 0
      }
    }
  };
  
  pushLineMessage(userId, flexMessage);
}

// ==================== Utility Functions ====================

/**
 * Creates standardized response object
 */
function createResponse(success, message, data) {
  const response = {
    success: success,
    message: message
  };
  
  if (data) {
    response.data = data;
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}
