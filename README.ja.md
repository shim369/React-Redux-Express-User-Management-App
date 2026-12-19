# React × Redux User Management System

[English](README.md) | **日本語**

React + Redux Toolkit(TypeScript)のフロントエンドと、Express + PostgreSQL の REST API で作ったユーザー管理アプリです。
ユーザー登録、JWT でのログイン、ユーザー一覧の表示、プロフィールの編集・削除ができます。

| | 技術 |
|---|---|
| frontend(`user-management-system/`) | React 19 / Redux Toolkit / React Router 8 / TypeScript 7 / Vite 8 / axios |
| backend(`ums-backend/`) | Node.js / Express 5 / TypeScript 7 / PostgreSQL(pg)/ bcrypt / jsonwebtoken |

## スクリーンショット

![ユーザー一覧](docs/screenshots/users.png)

| ログイン | プロフィール |
|---|---|
| ![ログイン](docs/screenshots/login.png) | ![プロフィール](docs/screenshots/profile.png) |

| 設定 | スマートフォン |
|---|---|
| ![設定](docs/screenshots/settings.png) | <img src="docs/screenshots/mobile.png" alt="スマートフォン" width="260"> |

## API(backend)

| メソッド | パス | 内容 | 使える人 |
|---|---|---|---|
| POST | `/api/users/register` | 登録(パスワードは bcrypt でハッシュ化) | 誰でも |
| POST | `/api/users/login` | ログイン(JWT を Cookie で渡す。有効期限1時間) | 誰でも |
| POST | `/api/users/logout` | ログアウト | 誰でも |
| GET | `/api/users/me` | ログイン中のユーザーとセッションの期限 | ログイン済み |
| GET | `/api/users` | ユーザーの一覧 | ログイン済み |
| GET | `/api/users/:id` | ユーザーを1件取得 | ログイン済み |
| PUT | `/api/users/:id` | プロフィールを更新 | 本人 |
| DELETE | `/api/users/:id` | アカウントを削除 | 本人 |

## ページ(frontend)

| パス | 内容 |
|---|---|
| `/login` / `/register` | ログイン・登録 |
| `/` | ユーザーの一覧と検索 |
| `/profile` | 自分のプロフィールの編集とアカウントの削除 |
| `/profile/:userId` | ほかのユーザーのプロフィール(閲覧のみ) |
| `/settings` | 設定(文字の大きさ) |

ログインと登録以外のページは、ログインが必要です。

## セキュリティ

- JWT は `httpOnly`・`SameSite=Strict` の Cookie に入れ、ページのスクリプトから読めないようにしています。本番(`NODE_ENV=production`)では `Secure` も付くため、HTTPS が必要です。
- `SameSite=Strict` のため、フロントエンドと API は同じサイトに置きます。
- パスワードハッシュは API の応答に含めません。
- 入力は zod で検証し、ログイン・登録・API 全体に回数制限をかけています。
- CORS は `CORS_ORIGIN` のオリジンだけを許可します。
- 環境変数が足りない、または `JWT_SECRET` が32文字未満のときは起動しません。

## 起動方法

Node.js 22.22.2 以上と、Docker または PostgreSQL が必要です。

### backend

`ums-backend/.env.example` を `ums-backend/.env` にコピーし、`DB_PASSWORD` と `JWT_SECRET` を書きます。

```bash
cd ums-backend
npm install
docker compose up -d   # 開発用の PostgreSQL。手元の PostgreSQL を使うなら不要
npm run migrate        # テーブルを作る。既存のテーブルには created_at を足す
npm run dev            # http://localhost:4000
```

本番では `npm run build` のあとに `npm start` を実行します。

### frontend

```bash
cd user-management-system
npm install
npm run dev            # http://localhost:3000
```

開発サーバーは `/api` を `http://localhost:4000` に転送します。変えるときは `.env.example` を `.env` にコピーして書き換えます。

### テスト

どちらのフォルダでも `npm test` で実行します。データベースは不要です。
