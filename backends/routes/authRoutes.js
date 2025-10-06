import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const router = express.Router();

// ===================== REGISTER =====================
router.post("/register", async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const existingUser = await User.findOne({ username, role });
    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({ username, passwordHash, role });

    res.json({ message: "✅ User created successfully" });
  } catch (err) {
    console.error("❌ Error in /register:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

// ===================== LOGIN =====================
router.post("/login", async (req, res) => {
  try {
    const { username, password, role } = req.body;
    if (!username || !password || !role) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const user = await User.findOne({ username, role });
    if (!user) {
      return res.status(401).json({ message: "Invalid username or role" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid password" });
    }

    res.json({ role: user.role });
  } catch (err) {
    console.error("❌ Error in /login:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

export default router;
