const admin = require('firebase-admin');

const serviceAccount = {
  projectId: 'civicproof-68103',
  clientEmail: 'firebase-adminsdk-fbsvc@civicproof-68103.iam.gserviceaccount.com',
  privateKey: process.env.FIREBASE_PRIVATE_KEY
};

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const idToken = process.env.TEST_ID_TOKEN;

admin.auth().verifyIdToken(idToken).then(decoded => {
  console.log('SUCCESS:', JSON.stringify(decoded, null, 2));
}).catch(err => {
  console.log('ERROR:', err.message);
  console.log('Code:', err.code);
  console.log('Stack:', err.stack);
});