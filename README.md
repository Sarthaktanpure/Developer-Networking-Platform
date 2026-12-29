# Developer Networking Platform

A full-stack application for discovering developers, building professional connections, and chatting with accepted connections.

**Frontend:** React + Vite  |  **Backend:** Node.js + Express  |  **Database:** MongoDB + Mongoose  |  **Real-time:** Socket.IO

## Features

- Create an account, log in, log out, and recover a forgotten password.
- View and update a developer profile, including skills and a profile photo URL.
- Browse developer profiles and open a detail page backed by saved user data.
- Send, accept, and decline connection requests.
- View accepted connections and exchange persistent real-time messages.
- Use the responsive interface on desktop and mobile.

## Architecture

The frontend is deployed to Vercel and the API and Socket.IO server are deployed to Render. They are separate projects in this repository and use separate environment variables.

```mermaid
flowchart LR
    Browser[Browser / React + Vite]
    Vercel[Vercel frontend]
    Render[Render API + Socket.IO]
    MongoDB[(MongoDB)]

    Browser --> Vercel
    Browser -->|HTTP requests with cookies| Render
    Browser <-->|Socket.IO with cookie| Render
    Render --> MongoDB
```

## Repository layout

```text
backend/
  controllers/       Request handling
  dbs/               MongoDB connection
  middlewares/       Authentication and error handling
  models/            User, connection request, and chat schemas
  routes/            Express routes
  utils/             Validation, email, and Socket.IO setup
  server.js
  seed.js
  .env.example
  package.json

frontend/
  src/
    components/      Shared UI components
    pages/           Landing, auth, network, profile, and chat pages
    App.jsx
    main.jsx
    styles.css
  index.html
  vite.config.mjs
  vercel.json
  .env.example
  package.json

package.json         Local development shortcuts
README.md
```

## Local setup

Requirements: Node.js 20.19 or newer, npm, and a running MongoDB database.

### 1. Install dependencies

Run each command from the repository root:

```bash
cd backend
npm install
```

In a second terminal:

```bash
cd frontend
npm install
```

### 2. Configure environment files

Copy `backend/.env.example` to `backend/.env`. Set `DATABASE_KEY` and replace `JWT_SECRET_KEY` with a long random value. Add `EMAIL` and `EMAIL_PASSWORD` if you want password reset emails to send.

Copy `frontend/.env.example` to `frontend/.env`. The local `VITE_API_URL` value points to `http://localhost:7777`.

The backend reads only `backend/.env`. Vite reads only `frontend/.env`. Both `.env` files are ignored by Git.

### 3. Add sample developer profiles

With the backend environment configured and MongoDB reachable, run:

```bash
cd backend
npm run seed
```

The seed command adds eight schema-valid sample profiles. It skips matching sample email addresses and does not overwrite existing users. It refuses to run when `NODE_ENV=production` unless `ALLOW_SAMPLE_DATA=true` is explicitly set.

### 4. Start the applications

Start the backend in one terminal:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`.

The repository root also has shortcut scripts: `npm run dev`, `npm run dev:frontend`, `npm run build`, `npm start`, and `npm run seed`.

## Deployment

### Vercel frontend

Create a Vercel project from this repository and set **Root Directory** to `frontend`. Use the Vite framework preset; the build command is `npm run build` and the output directory is `dist`. `frontend/vercel.json` routes client-side page URLs back to the app entry point.

Set this Vercel environment variable:

| Variable | Value |
|---|---|
| `VITE_API_URL` | Public Render backend origin, such as `https://your-api.onrender.com` |

Vite includes this value in the frontend build, so redeploy after changing it.

### Render backend

Create a Render Web Service from this repository and set **Root Directory** to `backend`.

- Build command: `npm install`
- Start command: `npm start`

Set these Render environment variables:

| Variable | Purpose |
|---|---|
| `NODE_ENV` | Set to `production` |
| `DATABASE_KEY` | MongoDB connection string |
| `JWT_SECRET_KEY` | Secret used to sign and verify JWTs |
| `CLIENT_URL` | Vercel site origin; used for password reset links |
| `CLIENT_ORIGINS` | Allowed frontend origin(s), comma-separated if needed |
| `EMAIL` | Sender account for password reset emails |
| `EMAIL_PASSWORD` | Sender account password or app password |

Render provides `PORT` to the service. Do not put backend secrets in Vercel. Only `VITE_API_URL` belongs in the frontend environment.

Since Vercel and Render use different origins, production auth cookies use `httpOnly`, `Secure`, and `SameSite=None`. API and Socket.IO connections send credentials, and Render allows origins listed in `CLIENT_ORIGINS`. Use HTTPS for both deployments.

## Pages

| Path | Purpose |
|---|---|
| `/` | Landing page |
| `/signup` | Create an account |
| `/login` | Log in |
| `/forgot-password` | Request a password reset link |
| `/reset-password/:token` | Set a new password |
| `/feed` | Browse developers |
| `/developers/:userId` | View a developer's saved public profile |
| `/requests` | Review incoming connection requests |
| `/connections` | View accepted connections and open chats |
| `/profile` | Edit your profile or log out |
| `/chat/:userId` | View and send messages |

## API routes

Responses use the JSON shape `{ "success": boolean, "message": string, "data": any }`. Errors use the same shape with `data: null`.

| Method | Route | Access |
|---|---|---|
| `POST` | `/signup` | Public |
| `POST` | `/login` | Public |
| `POST` | `/logout` | Public |
| `POST` | `/forgot-password` | Public |
| `POST` | `/reset-password/:token` | Public |
| `GET` | `/profile/view` | Authenticated |
| `PATCH` | `/profile/edit` | Authenticated |
| `PATCH` | `/profile/editPassword` | Authenticated |
| `POST` | `/request/send/:status/:toUserId` | Authenticated |
| `POST` | `/request/review/:status/:requestId` | Authenticated |
| `GET` | `/user/requests/received` | Authenticated |
| `GET` | `/user/connections` | Authenticated |
| `GET` | `/user/feed` | Authenticated |
| `GET` | `/user/profile/:userId` | Authenticated |
| `GET` | `/chat/:targetUserId` | Authenticated |

## Request and authentication flow

1. The browser sends a request to the Express server in `backend/server.js` with cookies enabled.
2. A protected route runs `backend/middlewares/auth.js`, which verifies the JWT from the `token` cookie and loads the current user.
3. The route calls a controller. The controller reads or updates a Mongoose model and returns `{ success, message, data }`.
4. Controller errors go to `backend/middlewares/errorHandler.js`.

Signup and login hash passwords with bcrypt, sign a JWT using `JWT_SECRET_KEY`, and set the JWT in an `httpOnly` cookie. The frontend never stores the token in browser storage.

## Chat flow

The chat page loads the conversation using `GET /chat/:targetUserId`, then opens a Socket.IO connection with credentials. `backend/utils/socket.js` verifies the same JWT cookie used by API routes.

The client emits `joinChat` with a target user ID and sends `sendMessage` with the target ID and message text. The server uses the authenticated socket user as the sender, saves the message in the `Chat` model, and emits `messageReceived` to the conversation room. The page removes its listeners and disconnects when it unmounts.

## Project links

Maintained by [Sarthak Tanpure](https://github.com/Sarthaktanpure). Source code: [Developer Networking Platform on GitHub](https://github.com/Sarthaktanpure/Developer-Networking-Platform).

This publication starts with a clean Git history. Earlier backend and chat work in the project history was attributed to `Utkarshcode1412` and `Pawar Utkarsh Mohan`; that contribution is acknowledged here.
