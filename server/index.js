require("dotenv").config();

const express = require("express");
const cors = require("cors");
const passport = require("passport");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const functions = require("firebase-functions");
const { admin } = require("./FirebaseCredentials");
const session = require("express-session");
const {auth} = require("./Middleware/Auth")


const SECRET = process.env.JWT_SECRET;

require("./config/passport");

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://smartupload-79b29.web.app",
    "https://smartupload-79b29.firebaseapp.com"
  ],
  credentials: true,
}));

app.use(session({
  secret: SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true,
    sameSite: "none",
    maxAge: 24 * 60 * 60 * 1000,
  },
}));

app.use(express.json());
app.use(cookieParser());
app.use(passport.initialize());
app.use(passport.session());




app.set("auth", auth);



const FileRoutes = require("./Routes/FileRoutes");
const TabRoutes = require("./Routes/TabRoutes");
const AuthRoutes = require("./Routes/AuthRoutes");
const UserRoutes = require("./Routes/UserRoutes");

app.use("/", UserRoutes);
app.use("/", TabRoutes);
app.use("/", FileRoutes);
app.use("/", AuthRoutes);



app.get("/", (req, res) => res.send("Backend Running"));

// app.listen(5000, () => console.log("Server running on port 5000"));

exports.api = functions.https.onRequest(app);

