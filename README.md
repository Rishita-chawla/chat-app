## React Native + Node.js Chat App (1:1)

This repository contains a minimal real-time 1:1 chat application built with:

- Server: Node.js (Express + Socket.IO) with MongoDB (Mongoose) and JWT auth
- Mobile: React Native (Expo) with Socket.IO client and Axios

### Features (MVP)

- JWT-based Register/Login
- User list with last message, online/offline status, and unread count
- Real-time messaging via Socket.IO
- Messages persisted in MongoDB
- Typing indicator
- Delivery and read receipts

### Project Structure

```
./
  /server          # Node.js Express + Socket.IO backend
  /mobile          # React Native (Expo) frontend
  README.md
```

---

## Server Setup (/server)

### Prerequisites

- Node.js 18+
- MongoDB (local or cloud, e.g. Atlas)

### Env Vars

Create `/server/.env` using the example below:

```
PORT=4000
MONGO_URI=mongodb://localhost:27017/rn_chat
JWT_SECRET=replace-with-a-strong-secret
CLIENT_ORIGIN=http://localhost:19006
```

- `CLIENT_ORIGIN` is used for CORS; for Expo web it’s typically `http://localhost:19006`. For devices, set to `*` or your LAN IP origin.

### Install & Run

```
cd server
npm install
npm run dev
```

Server runs on `http://localhost:4000` by default.

### REST API

- POST `/auth/register` { name, email, password }
- POST `/auth/login` { email, password }
- GET `/users` (auth)
- GET `/conversations/:id/messages` (auth) — `:id` is the other userId

### Socket Events

- `message:send`  -> send new message `{ to, content, tempId? }`
- `message:new`   -> receive message `{ message }`
- `message:delivered` -> delivery receipt `{ messageId }`
- `message:read` -> read receipt `{ from }` (client -> server) and `{ messageIds }` (server -> clients)
- `typing:start|stop` `{ to }`
- Presence events: `user:online`, `user:offline` `{ userId }`

---

## Mobile Setup (/mobile)

### Prerequisites

- Node.js 18+
- Expo CLI (`npm i -g expo` optional; `npx expo` works without global install)

### Configure server URL

Update `mobile/src/config.ts` if needed (defaults to `http://localhost:4000`). For a physical device, replace with your machine’s LAN IP, e.g. `http://192.168.1.10:4000`.

### Install & Run

```
cd mobile
npm install
npx expo start
```

Open on iOS/Android (Expo Go) or Web.

---

## Sample Users

You can register via the app, or seed manually using API calls (e.g. Postman) to `/auth/register`.

Example payloads:

```
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "Password123!"
}
{
  "name": "Bob",
  "email": "bob@example.com",
  "password": "Password123!"
}
```

---

## Notes

- This is a minimal educational implementation suitable for MVP use. Production deployments should add rate limiting, input validation, logging, monitoring, and robust error handling.
- Delivery receipts are marked when the recipient is online at send time; read receipts are triggered when the chat view is open and the client emits `message:read`.
- For Expo on devices, ensure server and device are on the same network and use the machine LAN IP as `SERVER_URL` on mobile.

