const {
  google,
  microsoft,
  googleCallBack,
  microsoftCallBack,
  yahoo,
  yahooCallBack,
  logout,
} = require("../Controllers/AuthControllers");

const Router = require("express").Router();

Router.get("/auth/google", google);
Router.get("/auth/google/callback", googleCallBack);
Router.get("/auth/microsoft", microsoft);
Router.get("/auth/microsoft/callback", microsoftCallBack);
Router.get("/auth/yahoo", yahoo);
Router.get("/auth/yahoo/callback", yahooCallBack);
Router.get("/logout", logout);

module.exports = Router;