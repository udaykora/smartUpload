const admin = require("firebase-admin");
const { Storage } = require("@google-cloud/storage");
const serviceAccount = require("./smartupload-2a32d-firebase-adminsdk-fbsvc-ed11b11578.json");

const BUCKETS = {
  US: process.env.SMARTUPLOAD_US ,
  "EUROPE CENTRAL-2": process.env.SMARTUPLOAD_EUROPE ,
  "AUSTRALIA SOUTHEAST-1": process.env.SMARTUPLOAD_AUSTRALIA,
};

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

const storage = new Storage({
  credentials: serviceAccount,
  projectId: serviceAccount.project_id,
});

const bucket = (Region) => {
  const bucketName = BUCKETS[Region] || "smartupload-79b29-aus";
  return storage.bucket(bucketName);
};

module.exports = { admin, db, bucket };