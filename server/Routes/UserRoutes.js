const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const { getUserId,SaveRegion } = require("../Controllers/UserControllers");

const {auth} = require("../Middleware/Auth")

router.get("/user", auth, (req, res) => {
  res.json(req.user);
});

router.get("/userid", auth, getUserId);
router.post("/save-region",auth,SaveRegion)

module.exports = router;