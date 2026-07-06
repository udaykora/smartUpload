const passport = require("passport");
const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET ;
const FRONTEND_URL = process.env.FRONTEND_URL;


const google = passport.authenticate("google", {
  scope: ["profile", "email"],
  prompt: "select_account",
  session: false,
});


const microsoft = passport.authenticate("microsoft", {
  prompt: "select_account",
  session: false,
});


const yahoo = passport.authenticate("yahoo", {
  session: true,
  scope: "openid email profile",
});


const googleCallBack = [
  passport.authenticate("google", {
    failureRedirect: FRONTEND_URL,
    session: false,
  }),
  (req, res) => {
    const token = jwt.sign(
      { name: req.user.name, email: req.user.email, photo: req.user.photo },
      SECRET
      
    );
    console.log("Google login success, redirecting with token");
    res.redirect(`${FRONTEND_URL}/#token=${token}`);
  },
];


const microsoftCallBack = [
  passport.authenticate("microsoft", {
    failureRedirect: FRONTEND_URL,
    session: false,
  }),
  (req, res) => {
    const token = jwt.sign(
      { name: req.user.name, email: req.user.email, photo: req.user.photo },
      SECRET
    );
    console.log("Microsoft login success, redirecting with token");
    res.redirect(`${FRONTEND_URL}/#token=${token}`);
  },
];


const yahooCallBack = [
  passport.authenticate("yahoo", {
    failureRedirect: FRONTEND_URL,
    session: true,
  }),
  (req, res) => {
    const token = jwt.sign(
      { name: req.user.name, email: req.user.email, photo: req.user.photo },
      SECRET,
      
    );
    console.log("Yahoo login success, redirecting with token");
    res.redirect(`${FRONTEND_URL}/#token=${token}`);
  },
];





const logout = (req, res) => {
  res.json({ message: "Logged out successfully" });
};

module.exports = {
  google,
  microsoft,
  googleCallBack,
  microsoftCallBack,
  yahoo,
  yahooCallBack,
  logout,
};