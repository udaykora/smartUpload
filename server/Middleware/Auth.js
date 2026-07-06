const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET || "myjwtsecret";

const auth = (req, res, next) => {

  const headerToken = req.headers?.authorization?.split(" ")[1];
  const cookieToken = req.cookies?.token;

  const token = headerToken || cookieToken;

  if (!token) return res.status(401).json({ error: "No token found" });

  try {
    const user = jwt.verify(token, SECRET);
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

module.exports = {auth}