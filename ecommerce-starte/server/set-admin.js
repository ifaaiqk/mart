import { auth } from './firebase.js';
const user = await auth.getUserByEmail(process.argv[2]);
await auth.setCustomUserClaims(user.uid, { admin: true });
console.log('Admin set. Sign out and in again.');
