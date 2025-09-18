
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const authRoutes = require("./routes/auth");


const app = express();
app.use(express.json());

// Kết nối MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/session_auth");

// Session setup (with cookies)
app.use(
  session({
    // cookie name left default (connect.sid) to match the image
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: "mongodb://127.0.0.1:27017/session_auth" }),
    cookie: {
      httpOnly: true, // prevents client-side JS from reading cookie
      secure: false,  // set `true` if using HTTPS
      maxAge: 1000 * 60 * 60 // 1 hour
    },
  })
);

// Mount router
app.use("/auth", authRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});