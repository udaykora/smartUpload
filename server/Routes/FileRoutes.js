const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { getFiles, deleteFile ,generateUploadUrl,saveFileMetadata,getSignedReadUrl } = require("../Controllers/FileController");




const SECRET = process.env.JWT_SECRET || "myjwtsecret";

const {auth} = require("../Middleware/Auth");
const { Auth } = require("firebase-admin/auth");

router.get("/files", auth, getFiles);
router.delete("/delete", auth, deleteFile);
router.get("/generate-upload-url", auth, generateUploadUrl);
router.post("/save-file-metadata", auth, saveFileMetadata);
router.get("/get-signed-read-url", auth, getSignedReadUrl);
module.exports = router;