const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { createTab, updateTab } = require("../Controllers/TabControllers");

const SECRET = process.env.JWT_SECRET;
const {auth} = require("../Middleware/Auth")

router.post("/tabs", auth, createTab);
router.put("/edittab/:tabId", auth, updateTab);

module.exports = router;