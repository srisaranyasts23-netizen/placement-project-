const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const protect = require("../middleware/auth");
const User = require("../models/User");
const Otp = require("../models/Otp");
const sendEmail = require("../utils/sendEmail");

// -------- 1. Send OTP --------
router.get("/send-otp", protect, async (req, res) => {
  try {
    const otpCode = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP
    await Otp.create({ user: req.user._id, otp: otpCode });

    // Send OTP to user email
    await sendEmail(
      req.user.email,
      "Your OTP Code 🔑",
      `Hi ${req.user.fullName},\n\nYour OTP is: ${otpCode}\nIt will expire in 5 minutes.\n\n- Expense Tracker`
    );

    res.json({ message: "OTP sent to your registered email" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// -------- 2. Verify OTP --------
router.put("/verify-otp", protect, async (req, res) => {
  try {
    const { otp } = req.body;
    const record = await Otp.findOne({ user: req.user._id, otp });

    if (!record) return res.status(400).json({ message: "Invalid or expired OTP" });

    await Otp.deleteMany({ user: req.user._id }); // clear OTPs
    res.json({ message: "OTP verified successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// -------- 3. Change Name --------
router.put("/change-name", protect, async (req, res) => {
  try {
    const { new_name } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { fullName: new_name },
      { new: true }
    );
    res.json({ message: "Name updated", fullName: user.fullName });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// -------- 4. Change Password --------
router.put("/change-password", protect, async (req, res) => {
  try {
    const { new_password } = req.body;
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(new_password, salt);

    await User.findByIdAndUpdate(req.user._id, { password: hashedPassword });
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// -------- 5. Set Limit --------
router.put("/set-limit", protect, async (req, res) => {
  try {
    const { limit } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { spend_limit: limit },
      { new: true }
    );
    res.json({ message: "Spend limit updated", spend_limit: user.spend_limit });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});



// Save device ID for push notifications
router.post("/save-noti-id", protect, async (req, res) => {
  try {
    const { notificationId } = req.body;
    if (!notificationId) {
      return res.status(400).json({ message: "Device ID is required" });
    }

    // Update the current user
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { device_id: notificationId },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ message: "Device ID saved successfully", device_id: user.device_id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
