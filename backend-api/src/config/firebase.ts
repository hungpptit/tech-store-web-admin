import * as admin from 'firebase-admin';

// Bạn cần thêm file serviceAccountKey.json vào thư mục config này (không push lên github)
// Có thể lấy trên Firebase Console -> Project Settings -> Service Accounts -> Generate new private key
// eslint-disable-next-line @typescript-eslint/no-var-requires
let serviceAccount: any;
try {
  serviceAccount = require('./serviceAccountKey.json');
} catch (error) {
  console.warn("⚠️  Chưa tìm thấy file serviceAccountKey.json! Vui lòng thêm vào backend-api/src/config/");
  serviceAccount = {};
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

export const db = admin.firestore();
