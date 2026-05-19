import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

if (!admin.apps.length) {
  const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH;
  
  try {
    if (serviceAccountPath) {
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccountPath)
      });
      console.log('✔ [Firebase Admin] Initialized with Service Account Key.');
    } else if (process.env.FIREBASE_PROJECT_ID) {
      admin.initializeApp({
        projectId: process.env.FIREBASE_PROJECT_ID
      });
      console.log(`✔ [Firebase Admin] Initialized with Project ID: ${process.env.FIREBASE_PROJECT_ID}`);
    } else {
      console.warn('⚠ [Firebase Admin] No credentials or project ID in .env. Initializing in fallback mode.');
      admin.initializeApp();
    }
  } catch (error) {
    console.error('❌ [Firebase Admin] Initialization failed:', error.message);
    // Initialize in fallback mode to prevent startup crash
    admin.initializeApp();
  }
}

export { admin };
