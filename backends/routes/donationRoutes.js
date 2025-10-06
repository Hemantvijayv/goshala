import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import Donation from "../models/Donation.js";

const router = express.Router();

// ===== Multer Setup =====
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ===== POST: Add new donation =====
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const donationData = req.body;

    let donation;

    // Handle money donation
    if (donationData.type === "money") {
      const { name, address, amount, method } = donationData;
      if (!name || !address || !amount || !method) {
        return res.status(400).json({ error: "Missing required fields for money donation" });
      }
      donation = new Donation({
        name,
        address,
        amount,
        method,
        type: "money",
      });
    }

    // Handle food donation
    else if (donationData.type === "food") {
      const { typeOfFood, quantity, address } = donationData;
      if (!typeOfFood || !quantity || !address) {
        return res.status(400).json({ error: "Missing required fields for food donation" });
      }
      donation = new Donation({
        type: "food",
        foodType: typeOfFood,
        quantity,
        address,
      });
    }

    // Handle cow adoption
    else if (donationData.type === "adoption") {
      const { name, address, goshala } = donationData;
      if (!name || !address || !goshala) {
        return res.status(400).json({ error: "Missing required fields for adoption" });
      }
      donation = new Donation({
        name,
        address,
        goshala,
        type: "adoption",
      });
    }

    else {
      return res.status(400).json({ error: "Invalid donation type" });
    }

    await donation.save();
    res.json({ message: "Donation saved successfully!" });
  } catch (err) {
    console.error("❌ Error adding donation:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ===== GET: Fetch all donations =====
router.get("/", async (req, res) => {
  try {
    const donations = await Donation.find().sort({ createdAt: -1 });
    res.json(donations);
  } catch (err) {
    console.error("❌ Error fetching donations:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
