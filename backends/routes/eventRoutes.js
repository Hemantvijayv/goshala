import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import Event from "../models/Event.js";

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

// ===== POST: Add Event =====
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const { title, date, description } = req.body;
    if (!title || !date || !description) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const event = new Event({
      title,
      date,
      description,
      photo: req.file ? req.file.path : null,
    });

    await event.save();
    res.json({ message: "Event created successfully!" });
  } catch (err) {
    console.error("❌ Error creating event:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ===== GET: Fetch All Events =====
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ date: -1 });
    res.json(events);
  } catch (err) {
    console.error("❌ Error fetching events:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ===== POST: Register for an Event =====
router.post("/register", async (req, res) => {
  try {
    const { eventName, name, phone } = req.body;
    if (!eventName || !name || !phone) {
      return res.status(400).json({ message: "All fields are required" });
    }

    console.log(`📅 New registration for ${eventName}: ${name} (${phone})`);
    res.json({ message: `Successfully registered for ${eventName}` });
  } catch (err) {
    console.error("❌ Error registering for event:", err);
    res.status(500).json({ message: "Server error while registering" });
  }
});

export default router;
