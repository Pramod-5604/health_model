const admin = require('firebase-admin');

let appInstance;

if (!admin.apps.length) {
  appInstance = admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
    databaseURL: process.env.FIREBASE_DATABASE_URL || undefined,
  });
} else {
  appInstance = admin.app();
}

module.exports = { admin, appInstance };
