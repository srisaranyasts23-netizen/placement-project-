const admin = require('firebase-admin');
const serviceAccount = require('./project-1e93e-firebase-adminsdk-fbsvc-f4c968c157.json');

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://videocall-174e6.firebaseio.com"
  });
}

module.exports = admin;
