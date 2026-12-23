# Shop starter

## Setup (Node 20.12 or newer)
1. Firebase console: create a project, enable Authentication > Google, create a Firestore database.
2. Project settings > Service accounts: generate a key, save it as `server/serviceAccount.json` (keep it private).
3. Project settings > General: add a web app and copy its config into `client/.env`.
4. Create a Cloudinary account and copy the keys into `server/.env`.
5. Paste `firestore.rules` into Firestore > Rules and publish.

Copy each `.env.example` to `.env`, then:

    cd server && npm install && npm run dev
    cd client && npm install && npm run dev

## Make yourself admin
Sign in once on the site, then in `server`: `npm run admin -- you@email.com`. Sign out and in again.
