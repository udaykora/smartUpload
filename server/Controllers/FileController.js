const { bucket, db } = require("../FirebaseCredentials.js");

const getFiles = async (req, res) => {
  try {
    if (!req.user) return res.status(401).send("Unauthorized");

    const { UserId, TabId, Region } = req.query;
    if (!TabId) return res.status(400).send("TabId is required");

    const [storageFiles] = await bucket(Region).getFiles({
      prefix: `uploads/${UserId}/${TabId}/`,
    });

   


    const files = storageFiles.map((file) => {
      const fileName = file.name.split("/").pop();
      return {
        storagePath: file.name,
        originalName: fileName.substring(fileName.indexOf("_") + 1),
        tabId: TabId,
        // ✅ publicUrl removed
      };
    });

    res.send({ files });
  } catch (error) {
    console.error("GetFiles error:", error);
    res.status(500).send(error.message);
  }
};

const generateUploadUrl = async (req, res) => {
  try {
    const { fileName, fileType, userId, tabId, region } = req.query;

    if (!fileName || !fileType || !userId || !tabId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (
      fileType === "application/zip" ||
      fileType === "application/x-zip-compressed" ||
      fileName.endsWith(".zip")
    ) {
      return res.status(400).json({ message: "ZIP files are not allowed" });
    }

    const uniqueFileName = `${Date.now()}_${fileName}`;
    const storagePath = `uploads/${userId}/${tabId}/${uniqueFileName}`;
    const file = bucket(region).file(storagePath);

    const [signedUrl] = await file.getSignedUrl({
      version: "v4",
      action: "write",
      expires: Date.now() + 15 * 60 * 1000,
      contentType: fileType,
    });

    return res.json({
      signedUrl,
      storagePath,
      bucket: bucket(region).name,
      originalName: fileName,
      tabId,
      // ✅ publicUrl removed
    });
  } catch (err) {
    console.error("generateUploadUrl error:", err);
    return res.status(500).json({ message: err.message });
  }
};

const saveFileMetadata = async (req, res) => {
  try {
    if (!req.user) return res.status(401).send("Unauthorized");

    const { userId, tabId, originalName, storagePath } = req.body;

    if (!userId || !tabId || !originalName || !storagePath) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const fileRef = db
      .collection("Users")
      .doc(req.user.email)
      .collection("Tabs")
      .doc(tabId)
      .collection("Files");

    const docRef = await fileRef.add({
      originalName,
      storagePath,
      createdAt: new Date().toISOString(),
    });

    return res.json({
      message: "File metadata saved",
      fileId: docRef.id,
    });
  } catch (err) {
    console.error("saveFileMetadata error:", err);
    return res.status(500).json({ message: err.message });
  }
};

// ✅ new endpoint
const getSignedReadUrl = async (req, res) => {
  try {
    if (!req.user) return res.status(401).send("Unauthorized");

    const { storagePath, region } = req.query;
    if (!storagePath) return res.status(400).send("storagePath is required");

    const file = bucket(region).file(storagePath);
    const [exists] = await file.exists();
    if (!exists) return res.status(404).send("File not found");

    const [signedUrl] = await file.getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + 15 * 60 * 1000,
    });

    return res.json({ signedUrl });
  } catch (err) {
    console.error("getSignedReadUrl error:", err);
    return res.status(500).json({ message: err.message });
  }
};

const deleteFile = async (req, res) => {
  if (!req.user) return res.status(401).send("Unauthorized");

  const { storagePath, Region } = req.query;
  if (!storagePath) return res.status(400).send("storagePath is required");

  try {
    const file = bucket(Region).file(storagePath);
    const [exists] = await file.exists();

    if (!exists) return res.status(404).send("File not found in GCS");

    await file.delete();

    const parts = storagePath.split("/");
    const tabId = parts[2];

    const filesRef = db
      .collection("Users")
      .doc(req.user.email)
      .collection("Tabs")
      .doc(tabId)
      .collection("Files");

    const snapshot = await filesRef
      .where("storagePath", "==", storagePath)
      .get();

    snapshot.forEach(async (doc) => {
      await doc.ref.delete();
    });

    res.send("File deleted successfully");
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).send(error.message);
  }
};

module.exports = { getFiles, deleteFile, generateUploadUrl, saveFileMetadata, getSignedReadUrl };