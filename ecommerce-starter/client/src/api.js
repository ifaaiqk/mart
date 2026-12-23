import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
const e = import.meta.env;
export const auth = getAuth(initializeApp({ apiKey: e.VITE_FB_API_KEY, authDomain: e.VITE_FB_AUTH_DOMAIN, projectId: e.VITE_FB_PROJECT_ID, appId: e.VITE_FB_APP_ID }));

export async function api(path, method = 'GET', body) {
  const headers = {};
  if (auth.currentUser) headers.Authorization = `Bearer ${await auth.currentUser.getIdToken()}`;
  if (body && !(body instanceof FormData)) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(body); }
  const res = await fetch(e.VITE_API_URL + path, { method, headers, body });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
