# LINE 美業預約系統（LINE Beauty Booking System）

一套整合 LINE 官方帳號與 Google 生態系的低成本、高效率預約管理解決方案，專為美業（美甲、美睫、美容等）打造。

## ✨ 專案特色

- 🎯 **零成本起步** - 使用 Google Apps Script 與 LINE Messaging API 免費方案
- 📱 **行動優先** - 透過 LINE LIFF 提供原生 App 般的使用體驗
- ⚡ **快速部署** - 30 分鐘內完成安裝與設定
- 🔔 **自動化通知** - LINE Flex Message 專業質感通知
- 📊 **數據追蹤** - 內建 CRM 顧客關係管理
- 🗓️ **行事曆同步** - 可選的 Google Calendar 整合

## 🚀 快速開始

### 新手入門

1. 📖 閱讀 **[快速入門指南（QUICKSTART.md）](QUICKSTART.md)** - 30 分鐘完成部署
2. 🎬 跟著 **[完整設定指南（SETUP.md）](SETUP.md)** 逐步操作
3. 🚢 參考 **[部署說明（DEPLOYMENT.md）](DEPLOYMENT.md)** 上線

### 已部署用戶

- 📘 查看 **[使用指南（USAGE.md）](USAGE.md)** 了解日常操作
- 💾 參考 **[資料庫結構（SCHEMA.md）](SCHEMA.md)** 管理數據
- 🏗️ 閱讀 **[系統架構（ARCHITECTURE.md）](ARCHITECTURE.md)** 深入了解

## 📚 完整文件索引

| 文件 | 說明 | 適用對象 |
|------|------|----------|
| **[🚀 QUICKSTART.md](QUICKSTART.md)** | 30 分鐘快速入門 | 新手、急需上線 |
| **[📖 SETUP.md](SETUP.md)** | 完整設定指南 | 首次安裝 |
| **[🚢 DEPLOYMENT.md](DEPLOYMENT.md)** | 部署說明（手動 & clasp） | 技術人員 |
| **[💾 SCHEMA.md](SCHEMA.md)** | 資料庫結構 | 需要調整資料表 |
| **[📘 USAGE.md](USAGE.md)** | 使用指南與範例 | 日常操作、管理員 |
| **[🏗️ ARCHITECTURE.md](ARCHITECTURE.md)** | 系統架構總覽 | 開發者、技術人員 |
| **[📋 REQUIREMENTS.md](REQUIREMENTS.md)** | 原始需求規格 | 了解專案需求 |

## 🎯 核心功能

### 顧客端（Customer）

- ✅ LINE LIFF 預約表單
- ✅ 自動取得 LINE 使用者資訊
- ✅ 即時預約狀態回饋
- ✅ 預約確認與變更通知
- ✅ 預約前一天自動提醒

### 管理端（Admin）

- ✅ Web 管理後台
- ✅ 預約審核（批准／拒絕）
- ✅ 預約時間變更
- ✅ 預約統計儀表板
- ✅ 服務項目管理
- ✅ 顧客資料追蹤（CRM）
- ✅ Google Calendar 同步（選用）

### 自動化（Automation）

- ✅ LINE Flex Message 專業通知
- ✅ 每日自動提醒排程
- ✅ 預約狀態變更通知
- ✅ 顧客到訪記錄自動更新

## 🛠️ 技術棧（Tech Stack）

- **前端**：HTML5 + CSS3 + JavaScript + LINE LIFF SDK
- **後端**：Google Apps Script (GAS)
- **資料庫**：Google Sheets
- **通訊**：LINE Messaging API
- **整合**：Google Calendar API（選用）

詳細架構說明請參見 [ARCHITECTURE.md](ARCHITECTURE.md)

## 📦 專案檔案

```
Small-Shop-Line-Booking/
├── Code.gs              # 後端邏輯（Google Apps Script）
├── index.html           # 顧客預約表單（LIFF）
├── admin.html           # 管理後台
├── appsscript.json      # Apps Script 設定
├── README.md            # 本文件
├── QUICKSTART.md        # 快速入門
├── SETUP.md             # 完整設定
├── DEPLOYMENT.md        # 部署指南
├── USAGE.md             # 使用說明
├── SCHEMA.md            # 資料結構
├── ARCHITECTURE.md      # 系統架構
├── REQUIREMENTS.md      # 需求規格
└── LICENSE              # MIT 授權
```

## ✅ 實作狀態

本專案已完全實作完成，所有功能可立即部署使用：

- ✅ 完整的後端 API（Code.gs）
- ✅ 顧客預約表單與 LIFF 整合（index.html）
- ✅ 管理後台介面（admin.html）
- ✅ Google Apps Script 設定（appsscript.json）
- ✅ 完整文件套件

## 🎓 使用情境

### 適合誰使用？

- 💅 美甲／美睫工作室
- 💇 美髮沙龍
- 💆 美容 SPA
- 🎨 其他需要預約制的美業服務

### 為什麼選擇這套系統？

- **低成本**：免費額度足夠中小型店家使用
- **易上手**：無需程式背景，30 分鐘完成設定
- **高整合**：顧客習慣的 LINE + 店家熟悉的 Google
- **可擴展**：程式碼開源，可依需求客製化

## 🔒 安全性

- LINE LIFF 使用者驗證
- Google Apps Script 權限控管
- Script Properties 保護機密資訊
- 試算表存取權限設定

詳細資訊請參見 [ARCHITECTURE.md 的安全性章節](ARCHITECTURE.md#-security-architecture)

## 📄 授權（License）

本專案採用 [MIT License](LICENSE) 授權，可自由使用於教育與商業用途。

## 🤝 貢獻（Contributing）

歡迎提交 Issue 或 Pull Request！

## 📞 支援（Support）

- 📖 詳閱各項文件
- 💡 查看 [USAGE.md 的 FAQ 章節](USAGE.md#faq)
- 🔍 參考 [SETUP.md 的故障排除](SETUP.md#故障排除troubleshooting)

---

**版本**：1.0.0  
**最後更新**：2025 年 12 月 20 日  
**開發者**：專為美業打造的預約管理解決方案
