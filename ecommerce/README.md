# Shop starter

## Services
1. Firebase: create a project, enable Authentication > Google, create a Firestore database, publish `firestore.rules`.
2. Firebase > Project settings: generate a service account key (keep it private) and add a web app.
3. Cloudinary: create an account and copy the keys.

## Run locally (Node 22)
Save the service account key as `server/serviceAccount.json`. Copy each `.env.example` to `.env` and fill it in. Then run `npm install`, `npm run api` in one terminal and `npm run dev` in another.

## Deploy to Vercel
1. Push this folder to a GitHub repository and import it in Vercel. Leave the root directory as is.
2. Add these environment variables: the four `VITE_FB_*`, the three `CLOUDINARY_*`, and `FIREBASE_SERVICE_ACCOUNT` (paste the whole JSON file as the value).
3. Deploy. Then add your `.vercel.app` domain in Firebase > Authentication > Settings > Authorized domains.

Redeploy after changing any variable.

## Make yourself admin
Sign in once on the site, then run `npm run admin -- you@email.com` locally. Sign out and in again.
