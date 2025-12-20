# Google 試算表資料庫結構（SCHEMA）

本文件說明 LINE 美業預約系統的 Google 試算表資料庫結構。

## 概述（Overview）

系統使用 Google 試算表作為資料庫，包含三個主要分頁：
1. **Bookings**：儲存所有預約紀錄
2. **Services**：定義可提供的服務
3. **Users**：追蹤顧客資訊與到訪歷史

## 分頁 1：Bookings（預約資料）

儲存所有顧客的預約資訊。

### 欄位（Columns）

| 欄位名稱 | 型別 | 說明 | 範例 | 必填 |
|----------|------|------|------|------|
| ID | String | 預約唯一識別碼（UUID） | `550e8400-e29b-41d4-a716-446655440000` | Yes |
| UserID | String | LINE 使用者 ID | `U1234567890abcdef` | Yes |
| Name | String | 顧客姓名 | `王小美` | Yes |
| Phone | String | 顧客電話 | `0912345678` | Yes |
| Date | String | 預約日期（YYYY-MM-DD） | `2025-12-12` | Yes |
| Time | String | 預約時間（HH:MM） | `14:30` | Yes |
| Service | String | 服務名稱 | `光療指甲` | Yes |
| Status | String | 預約狀態（見下方狀態列舉） | `Pending` | Yes |
| CreatedAt | String | 建立時間戳（ISO 8601） | `2025-12-10T10:30:00.000Z` | Yes |
| Note | String | 備註或特殊需求 | `對紅色過敏` | No |

### 狀態列舉（Status Enum）

- **Pending**：已送出，等待審核
- **Confirmed**：管理者已批准
- **Completed**：服務已完成
- **Cancelled**：已取消或遭拒絕

### 範例資料（Sample）

```
ID                                    | UserID              | Name   | Phone      | Date       | Time  | Service    | Status    | CreatedAt                    | Note
550e8400-e29b-41d4-a716-446655440000 | U1234567890abcdef  | 王小美  | 0912345678 | 2025-12-12 | 14:30 | 光療指甲   | Pending   | 2025-12-10T10:30:00.000Z    | 想要紅色
```

## 分頁 2：Services（服務項目）

定義店家可提供之服務。

### 欄位（Columns）

| 欄位名稱 | 型別 | 說明 | 範例 | 必填 |
|----------|------|------|------|------|
| ID | Number | 服務 ID | `1` | Yes |
| ServiceName | String | 服務名稱 | `基礎保養` | Yes |
| Duration (mins) | Number | 服務時長（分鐘） | `60` | Yes |
| Price | Number | 服務價格（TWD） | `1000` | Yes |

### 範例資料（Sample）

```
ID | ServiceName | Duration (mins) | Price
1  | 基礎保養     | 60              | 1000
2  | 光療指甲     | 120             | 1800
3  | 美睫服務     | 90              | 1500
4  | 美容護膚     | 90              | 2000
5  | 指甲彩繪     | 150             | 2500
```

### 備註（Notes）

- 服務會顯示在預約表單的下拉選單
- 顧客端顯示格式：`{ServiceName} ({Duration}分鐘 / NT${Price})`
- 可直接在此分頁新增／修改；表單會即時反映

## 分頁 3：Users（顧客資料）

用於顧客關係管理（CRM）。

### 欄位（Columns）

| 欄位名稱 | 型別 | 說明 | 範例 | 必填 |
|----------|------|------|------|------|
| UserID | String | LINE 使用者 ID（主鍵） | `U1234567890abcdef` | Yes |
| DisplayName | String | 顧客 LINE 顯示名稱 | `Mimi` | Yes |
| Phone | String | 顧客電話 | `0912345678` | Yes |
| LastVisit | String | 最近一次預約日期（YYYY-MM-DD） | `2025-10-01` | Yes |
| TotalVisits | Number | 總預約次數 | `5` | Yes |

### 範例資料（Sample）

```
UserID              | DisplayName | Phone      | LastVisit  | TotalVisits
U1234567890abcdef  | Mimi        | 0912345678 | 2025-10-01 | 5
U9876543210fedcba  | Amy         | 0923456789 | 2025-11-15 | 3
```

### 備註（Notes）

- 當顧客預約時會自動建立／更新紀錄
- UserID 由 LINE LIFF 自動擷取
- 每新增預約，TotalVisits 自動累加
- 可用於顧客經營與行銷分析

## 資料關聯（Relationships）

```
Bookings.UserID → Users.UserID（多對一）
Bookings.Service → Services.ServiceName（多對一）
```

## 資料驗證規則（Validation）

### Bookings 分頁

- **ID**：必須為唯一 UUID
- **Phone**：必須為 09 開頭的 10 位數
- **Date**：YYYY-MM-DD 格式，且不可早於今天
- **Time**：HH:MM（24 小時制）
- **Status**：必須為 Pending／Confirmed／Completed／Cancelled 之一

### Services 分頁

- **ID**：唯一正整數
- **Duration (mins)**：正整數
- **Price**：正數

### Users 分頁

- **UserID**：符合 LINE 使用者 ID 格式且唯一
- **TotalVisits**：非負整數

## 索引與效能（Indexing & Performance）

Google 試算表不支援傳統索引，建議：

1. **Users 分頁將 UserID 放在 A 欄** 以加速查找
2. **Bookings 分頁將 ID 放在 A 欄** 以加速查找
3. **限制歷史資料量**：將 6 個月以上的舊預約封存至另一分頁
4. **善用篩選**：利用內建濾器進行常見查詢

## 備份與維護（Backup & Maintenance）

### 例行備份

1. **自動**：利用 Google 雲端硬碟版本歷史
2. **手動**：每週匯出為 CSV／Excel
3. **封存**：將 6 個月以上的完成預約移至封存分頁

### 資料清理

1. **每月**：檢視並封存舊預約
2. **每季**：清理取消的預約
3. **每年**：匯出完整備份

### 資料完整性檢查

定期執行以下檢查：

1. Bookings 中無重複 ID
2. Bookings 的所有 UserID 皆存在於 Users
3. Bookings 的所有 Service 皆存在於 Services
4. CreatedAt 與 LastVisit 不出現未來日期
5. 每位顧客的 TotalVisits 與實際預約次數相符

## 變更與升級（Migration & Upgrades）

若需新增欄位：

1. **永遠在現有欄位的右側新增**
2. 更新 Apps Script 程式，支援新欄位
3. 為既有資料列提供預設值
4. 於本文件記錄變更

### 範例：新增「PaymentStatus」欄位

1. 在 Bookings 分頁的「Note」之後新增「PaymentStatus」
2. 既有資料預設為「Unpaid」
3. 更新 `Code.gs` 的 `createBooking()` 以寫入新欄位
4. 後台頁面增加付款狀態的顯示

## 故障排除（Troubleshooting）

### 常見問題

**問題**：資料未寫入
- 檢查：試算表權限（腳本需有編輯權）
- 檢查：分頁名稱是否完全一致（區分大小寫）
- 檢查：Script Properties 的 SHEET_ID 是否正確

**問題**：表單沒有載入服務
- 檢查：Services 分頁是否存在且有資料
- 檢查：欄位表頭是否為 ID、ServiceName、Duration (mins)、Price
- 檢查：資料列中間不可有空白列

**問題**：Users 紀錄未更新
- 檢查：UserID 格式是否正確
- 檢查：Users 分頁是否存在
- 檢查：欄位表頭是否正確

## 安全性考量（Security）

1. **存取控制**：設定合適的試算表共用權限
2. **敏感資料**：審慎評估儲存資訊（避免敏感醫療資訊）
3. **稽核軌跡**：使用版本歷史追蹤變更
4. **資料隱私**：遵循資料保護法規（GDPR、PDPA 等）

## 延伸資源（Resources）

- [Google Sheets API Documentation](https://developers.google.com/sheets/api)
- [Google Apps Script SpreadsheetApp Class](https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app)
- [Data Validation in Google Sheets](https://support.google.com/docs/answer/186103)
