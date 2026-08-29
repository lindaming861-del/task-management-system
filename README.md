# 任務管理系統

一個用 Next.js 16 建置的任務管理應用程式，可以建立、分類、追蹤任務，以及管理個人筆記。

## 技術棧

- **前端：** Next.js 16、React 19、TypeScript、Tailwind CSS
- **後端：** Next.js API Routes
- **資料庫：** SQLite（透過 Prisma ORM）
- **認證：** JWT（JSON Web Token）+ bcrypt 密碼哈希

## 功能

- 使用者註冊 / 登入（JWT 認證）
- 任務管理（新增、編輯、刪除、更改狀態）
- 分類管理（為任務設定顏色分類）
- 筆記功能（支援搜尋、標籤、來源標記）
- 響應式設計（支援手機和桌面）

## 快速開始

### 環境需求

- Node.js 22+
- npm 或 pnpm

### 安裝與執行

```bash
# 克隆倉庫
git clone https://github.com/lindaming861-del/task-management-system.git
cd task-management-system

# 安裝依賴
npm install

# 設定環境變數
cp .env.example .env
# 編輯 .env 設定你的 JWT_SECRET

# 初始化資料庫
npx prisma migrate dev

# 建立種子使用者（選擇性）
npx prisma db seed

# 啟動開發伺服器
npm run dev
```

開啟瀏覽器訪問 http://localhost:3000

### 預設帳號

- Email：`user@local.test`
- 密碼：`123456`

## Docker 部署

```bash
docker-compose up -d
```

## 專案結構

```
src/
├── app/
│   ├── api/          # API 路由
│   │   ├── auth/     # 認證相關
│   │   ├── tasks/    # 任務 API
│   │   ├── categories/ # 分類 API
│   │   └── memories/ # 筆記 API
│   ├── page.tsx      # 主頁面
│   └── layout.tsx    # 佈局
├── components/       # React 元件
│   ├── CategoriesPage.tsx
│   └── MemoriesPage.tsx
└── lib/
    └── prisma.ts     # Prisma 客戶端
prisma/
├── schema.prisma     # 資料庫模型
└── migrations/       # 資料庫遷移
```

## 授權

MIT
# 測試 PR
