/**
 * LINE 美業預約系統 - 主要後端程式
 * Google Apps Script 處理預約、LINE 整合和日曆管理
 */

// ==================== 設定檔 ====================
// 這些應該在腳本屬性或獨立的設定檔中設定
function getConfig() {
  const scriptProperties = PropertiesService.getScriptProperties();
  return {
    CHANNEL_ACCESS_TOKEN: scriptProperties.getProperty('CHANNEL_ACCESS_TOKEN') || '',
    SHEET_ID: scriptProperties.getProperty('SHEET_ID') || '',
    LIFF_ID: scriptProperties.getProperty('LIFF_ID') || '',
    ADMIN_CALENDAR_ID: scriptProperties.getProperty('ADMIN_CALENDAR_ID') || ''
  };
}

// ==================== HTTP 處理器 ====================

/**
 * 提供 HTML 頁面（LIFF 預約表單或管理後台）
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
 * 處理來自 LIFF 表單和管理操作的 POST 請求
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
        return createResponse(false, '無效的操作');
    }
  } catch (error) {
    Logger.log('doPost Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

// ==================== 預約操作 ====================

/**
 * 從客戶提交建立新預約
 */
function createBooking(data) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      throw new Error('找不到預約工作表');
    }
    
    // 為預約產生 UUID
    const bookingId = Utilities.getUuid();
    const timestamp = new Date().toISOString();
    
    // 新增預約資料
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
    
    // 更新或建立使用者記錄
    updateUserRecord(data.userId, data.displayName, data.phone);
    
    return createResponse(true, '預約申請已送出，等待設計師確認', { bookingId: bookingId });
  } catch (error) {
    Logger.log('createBooking Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

/**
 * 取得預約資料（如果提供則依狀態篩選）
 */
function getBookings(data) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      throw new Error('找不到預約工作表');
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    const headers = values[0];
    const bookings = [];
    
    // 跳過標題列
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
    
    return createResponse(true, '已取得預約資料', { bookings: bookings });
  } catch (error) {
    Logger.log('getBookings Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

/**
 * 更新預約狀態（批准/拒絕）
 */
function updateBookingStatus(data) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      throw new Error('找不到預約工作表');
    }
    
    const bookingId = data.bookingId;
    const newStatus = data.status; // 'Confirmed' 或 'Cancelled'
    
    // 依 ID 尋找預約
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
      throw new Error('找不到預約');
    }
    
    // 更新狀態
    sheet.getRange(rowIndex, 8).setValue(newStatus); // 第 8 欄是狀態
    
    // 傳送 LINE 通知
    const userId = bookingRow[1];
    const name = bookingRow[2];
    const date = bookingRow[4];
    const time = bookingRow[5];
    const service = bookingRow[6];
    
    if (newStatus === 'Confirmed') {
      sendConfirmationMessage(userId, name, date, time, service);
      
      // 如果有設定則同步到 Google 日曆
      if (config.ADMIN_CALENDAR_ID) {
        syncToCalendar(bookingId, name, date, time, service);
      }
    } else if (newStatus === 'Cancelled') {
      sendCancellationMessage(userId, name, date, time, service);
    }
    
    return createResponse(true, '狀態更新成功');
  } catch (error) {
    Logger.log('updateBookingStatus Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

/**
 * 將預約重新安排到新的日期/時間
 */
function rescheduleBooking(data) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      throw new Error('找不到預約工作表');
    }
    
    const bookingId = data.bookingId;
    const newDate = data.newDate;
    const newTime = data.newTime;
    
    // 依 ID 尋找預約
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
      throw new Error('找不到預約');
    }
    
    const oldDate = bookingRow[4];
    const oldTime = bookingRow[5];
    
    // 更新日期和時間
    sheet.getRange(rowIndex, 5).setValue(newDate); // 第 5 欄是日期
    sheet.getRange(rowIndex, 6).setValue(newTime); // 第 6 欄是時間
    
    // 傳送重新安排通知
    const userId = bookingRow[1];
    const name = bookingRow[2];
    const service = bookingRow[6];
    
    sendRescheduleMessage(userId, name, oldDate, oldTime, newDate, newTime, service);
    
    return createResponse(true, '預約重新安排成功');
  } catch (error) {
    Logger.log('rescheduleBooking Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

/**
 * 取得可用服務清單
 */
function getServices() {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Services');
    
    if (!sheet) {
      throw new Error('找不到服務工作表');
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    const services = [];
    
    // 跳過標題列
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      services.push({
        id: row[0],
        name: row[1],
        duration: row[2],
        price: row[3]
      });
    }
    
    return createResponse(true, '已取得服務清單', { services: services });
  } catch (error) {
    Logger.log('getServices Error: ' + error.toString());
    return createResponse(false, error.toString());
  }
}

// ==================== 使用者管理 ====================

/**
 * 在使用者工作表中更新或建立使用者記錄
 */
function updateUserRecord(userId, displayName, phone) {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Users');
    
    if (!sheet) {
      return; // 如果使用者工作表不存在則跳過
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    let userRow = null;
    let rowIndex = -1;
    
    // 尋找現有使用者
    for (let i = 1; i < values.length; i++) {
      if (values[i][0] === userId) {
        userRow = values[i];
        rowIndex = i + 1;
        break;
      }
    }
    
    const today = new Date().toISOString().split('T')[0];
    
    if (userRow) {
      // 更新現有使用者
      const totalVisits = (userRow[4] || 0) + 1;
      sheet.getRange(rowIndex, 2).setValue(displayName); // 顯示名稱
      sheet.getRange(rowIndex, 3).setValue(phone); // 電話
      sheet.getRange(rowIndex, 4).setValue(today); // 最後來訪
      sheet.getRange(rowIndex, 5).setValue(totalVisits); // 總來訪次數
    } else {
      // 建立新使用者
      sheet.appendRow([userId, displayName, phone, today, 1]);
    }
  } catch (error) {
    Logger.log('updateUserRecord Error: ' + error.toString());
  }
}

// ==================== Google 日曆整合 ====================

/**
 * 將已確認的預約同步到 Google 日曆
 */
function syncToCalendar(bookingId, name, date, time, service) {
  try {
    const config = getConfig();
    
    if (!config.ADMIN_CALENDAR_ID) {
      return; // 如果日曆未設定則跳過
    }
    
    const calendar = CalendarApp.getCalendarById(config.ADMIN_CALENDAR_ID);
    
    if (!calendar) {
      Logger.log('找不到日曆: ' + config.ADMIN_CALENDAR_ID);
      return;
    }
    
    // 解析日期和時間
    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = time.split(':').map(Number);
    
    const startDate = new Date(year, month - 1, day, hour, minute);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour default
    
    const title = `${service} - ${name}`;
    const description = `預約ID: ${bookingId}\n客戶: ${name}\n服務: ${service}`;
    
    calendar.createEvent(title, startDate, endDate, { description: description });
    
    Logger.log('已在日曆中建立預約事件: ' + bookingId);
  } catch (error) {
    Logger.log('syncToCalendar Error: ' + error.toString());
  }
}

// ==================== LINE 訊息 ====================

/**
 * 使用 Flex Message 格式傳送 LINE 推送訊息
 */
function pushLineMessage(userId, flexMessage) {
  try {
    const config = getConfig();
    
    if (!config.CHANNEL_ACCESS_TOKEN) {
      Logger.log('LINE Channel Access Token 未設定');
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
    Logger.log('LINE 訊息已傳送給: ' + userId);
    
    return response;
  } catch (error) {
    Logger.log('pushLineMessage Error: ' + error.toString());
  }
}

/**
 * 使用 Flex Message 傳送確認訊息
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
 * 傳送取消訊息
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
 * 傳送重新安排通知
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

// ==================== 自動提醒 ====================

/**
 * 檢查明天的預約並傳送提醒
 * 此函數應設定為時間觸發器（例如：每日上午 9:00）
 */
function checkReminders() {
  try {
    const config = getConfig();
    const sheet = SpreadsheetApp.openById(config.SHEET_ID).getSheetByName('Bookings');
    
    if (!sheet) {
      Logger.log('找不到預約工作表');
      return;
    }
    
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    // 計算明天的日期
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    
    // Check each booking
    for (let i = 1; i < values.length; i++) {
      const row = values[i];
      const bookingDate = row[4]; // 日期欄位
      const status = row[7]; // 狀態欄位
      
      // 將日期轉換為字串格式以便比較
      let dateStr = bookingDate;
      if (bookingDate instanceof Date) {
        dateStr = bookingDate.toISOString().split('T')[0];
      } else if (typeof bookingDate === 'string' && bookingDate.includes('/')) {
        // 處理 MM/DD/YYYY 格式
        const parts = bookingDate.split('/');
        dateStr = `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
      }
      
      // 如果預約是明天且已確認則傳送提醒
      if (dateStr === tomorrowStr && status === 'Confirmed') {
        const userId = row[1];
        const name = row[2];
        const time = row[5];
        const service = row[6];
        
        sendReminderMessage(userId, name, tomorrowStr, time, service);
      }
    }
    
    Logger.log('已完成提醒檢查: ' + tomorrowStr);
  } catch (error) {
    Logger.log('checkReminders Error: ' + error.toString());
  }
}

/**
 * 傳送提醒訊息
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

// ==================== 工具函數 ====================

/**
 * 建立標準化的回應物件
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
