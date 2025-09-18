const express = require("express");
const User = require("../models/User");

const router = express.Router();

// Đăng ký
router.post("/register", async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.json({ message: "User registered" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ message: "Invalid username or password" });

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return res.status(400).json({ message: "Invalid username or password" });

  req.session.userId = user._id;

  // Lấy connect.sid từ response header và set thêm cookie 'sid'
  // Nhưng express-session sẽ tự set connect.sid, ta set thêm 'sid' thủ công
  res.cookie('sid', req.sessionID, {
    httpOnly: true,
    secure: false,
    maxAge: 1000 * 60 * 60
  });

  res.json({ message: "Login successful" });
});

// Logout
router.post("/logout", (req, res) => {
  // Xóa cả connect.sid và sid
  res.clearCookie('connect.sid');
  res.clearCookie('sid');
  req.session.destroy(() => {
    res.json({ message: "Logged out" });
  });
});

// Route test profile (cần login)
router.get("/profile", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = await User.findById(req.session.userId).select("-password");
  res.json(user);
});

module.exports = router;
