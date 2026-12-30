# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## Install ImpanoLink on a phone

The production website can be installed as a PWA on Android and iPhone. On
Android, open the site in Chrome and choose **Install app** or **Add to Home
screen**. On iPhone, open it in Safari, tap **Share**, then **Add to Home
Screen**. The Install app button in the navigation shows these steps.

Android APKs are built by the `Build Android APK` GitHub Actions workflow.
Each successful workflow run uploads an APK artifact; pushing a version tag
such as `v1.0.0` also creates a GitHub release downloadable from the Install
app button. APKs built with the debug signing key may require uninstalling the
previous version before installing a later build.

## ImpanoLink AI

The AI assistant uses Google's Gemini API. Set `GEMINI_API_KEY` as a secret
environment variable for the server (Render and local `server/.env`); never
place the key in client-side environment variables. The server applies a
per-IP rate limit to public AI requests.

For local builds, run `npm run generate:pwa-assets` when the source icon
changes, then `npm run build` for the PWA or `npm run build:android` followed
by `npx cap sync android` for Android. The Android build uses the production
API URL configured in `.env.android`.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Realtime group chat

The group chat uses the ImpanoLink API and Socket.IO server. Configure
`VITE_API_URL` in the client environment to the backend URL (for local
development, `http://localhost:5000`). Configure `DATABASE_URL`, `JWT_SECRET`,
and `CLIENT_URL` in the server environment; `CLIENT_URL` accepts a comma-separated list of frontend origins.

Install dependencies in `server` and `client`. From the repository root, run
`npm run dev` to start the backend and `npm run dev:client` in a second
terminal to start the client. Create or log in to an account through the API
before opening `/chat`. Group messages, reactions, memberships, and chat
settings are stored in MongoDB; group messages are broadcast over Socket.IO.
Private inbox conversations and messages are stored in MongoDB and delivered
over Socket.IO. Show and direct-message notifications are persisted and shown
in the signed-in user's chat notifications. Voice and video calls use LiveKit
rooms assigned to a group; only authenticated members of that group can get a
call token. Group calls require the same LiveKit server credentials as Live
Show. Voice-message recording still needs a separate audio storage service.

The public Contact form submits to `POST /api/contact`. Messages are stored in
MongoDB and appear in the administrator-only `/admin/contact-messages` inbox.
Set `CONTACT_EMAIL` to receive an email copy; email delivery also requires
`EMAIL_USER` and `EMAIL_PASS`. The admin inbox remains available if email is
not configured.

## Categories, images, and likes

The backend exposes `GET /api/categories` and `GET /api/images` for public
discovery. Signed-in users can upload an image with
`POST /api/images/upload` (`multipart/form-data`, field `image`, optional
`purpose=profile|gallery` and `category_id`). `GET /api/images/mine` lists the
signed-in user's uploads; add `?purpose=profile` to fetch their profile photo.
Owners can delete their images with
`DELETE /api/images/:imageId`. Likes are saved per account with
`POST /api/images/:imageId/likes` and removed with
`DELETE /api/images/:imageId/likes`; gallery responses include like counts.

Image uploads require `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
`CLOUDINARY_API_SECRET` in the server environment. Category creation is
restricted to signed-in accounts whose email is listed in the server-only
`ADMIN_EMAILS` comma-separated allowlist; use `POST /api/categories` with
`categoryName` and optional `description`. Never put these values in the
frontend. The image endpoints also accept existing gallery records; legacy
images without an owner remain visible but cannot be removed by ordinary
accounts.

The old standalone Express backend's account model and token format are not
used: ImpanoLink's existing `/api/auth` routes and shared `User` model remain
the source of truth, so accounts, group chat, and Live Show keep using the
same login session.

## Live Show streaming

Live Show video uses LiveKit Cloud for scalable WebRTC delivery. Keep these
values on the server only; never add the API secret to the client:

- `LIVEKIT_URL`: the LiveKit server URL (`wss://...`)
- `LIVEKIT_API_KEY`
- `LIVEKIT_API_SECRET`

Create a LiveKit Cloud project and set those values in the server environment
before starting a broadcast. Without them, show creation and discovery still
work, but starting or joining the video stream returns a clear configuration
error. An administrator schedules a registered talent at `/admin/live-shows`; only
the assigned performer can start or end that broadcast. Admin access is
controlled by the server-only `ADMIN_EMAILS` allowlist, and allowlisted
administrator accounts cannot be assigned as performers. Anyone with the
show's link can watch, while comments, reactions, and one vote per account
require an ImpanoLink login. Comments and reactions briefly float over the
video; comment history and vote totals remain available. Show details,
comments, reactions, and votes are stored in MongoDB; live events and viewer
counts are sent over Socket.IO. The database enforces one active live show at
a time.

## Recommended production setup

The repository includes a Render Blueprint at `../render.yaml` for the API and
a Vercel rewrite so direct links such as `/live-show?show=...` work after
refreshing the page. A practical managed setup is:

1. Use MongoDB Atlas for the production database and create a database user
   with only the access the app needs.
2. Create a LiveKit Cloud project. Use its global edge network for media; keep
   its URL and API credentials on the server only.
3. Create the API from the Render Blueprint. Add the production frontend
   origin to `CLIENT_URL`, and provide `DATABASE_URL`, `LIVEKIT_URL`,
   `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, and the Cloudinary credentials in
   Render's secret environment settings. Set `ADMIN_EMAILS` to the
   comma-separated email addresses allowed to manage categories and live-show
   assignments. For a single administrator, list only that account's login
   email. Add
   `EMAIL_USER` and `EMAIL_PASS` for email-based account flows and Contact
   message email copies. Set `CONTACT_EMAIL` to the address that should receive
   Contact messages (it defaults to the first `ADMIN_EMAILS` entry). Render
   generates `JWT_SECRET` from the Blueprint.
4. Deploy `client` on Vercel and set `VITE_API_URL` to the deployed API's HTTPS
   URL in the Vercel project settings. Do not put LiveKit credentials in Vercel.
5. Use HTTPS and a paid, always-on API plan for production. Set `CLIENT_URL` to
   the exact frontend origin (no path), then verify `/api/health` and test a
   broadcast from a phone on mobile data.

The API currently uses in-memory Socket.IO rooms for viewer counts and live
events, so keep it at one instance until a shared Socket.IO adapter (such as
Redis) is configured. LiveKit Cloud carries the media traffic independently;
for broader API availability, add a shared adapter before scaling API
instances. Select hosting and LiveKit plans based on expected audience,
geography, and budget.
