
const { bucket } = require("../FirebaseCredentials.js");


const generateUploadUrl = async (req, res) => {
  try {
    const { fileName, fileType, userId, tabId, region } = req.query;

    if (!fileName || !fileType || !userId || !tabId) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    if (
      fileType === "application/zip" ||
      fileType === "application/x-zip-compressed" ||
      fileName.endsWith(".zip")
    ) {
      return res.status(400).json({
        message: "ZIP files are not allowed",
      });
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
      publicUrl: `https://storage.googleapis.com/${bucket(region).name}/${storagePath}`,
      originalName: fileName,
    });
  } catch (err) {
    console.error("generateUploadUrl error:", err);
    return res.status(500).json({
      message: err.message,
    });
  }
};

module.exports = {
  generateUploadUrl,
};