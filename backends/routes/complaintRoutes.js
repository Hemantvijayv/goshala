import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import twilio from "twilio";
import Complaint from "../models/Complaint.js";

const router = express.Router();


const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);



// ===== Multer Setup for File Upload =====
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = "uploads/";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// ===== POST: Submit a new complaint =====
router.post("/", upload.single("photo"), async (req, res) => {
  try {
    const { name, phone, location, description } = req.body;

    if (!name || !phone || !location || !description) {
      return res.status(400).json({ error: "All fields except photo are required." });
    }

    const complaint = new Complaint({
      name,
      phone,
      location,
      description,
      photo: req.file ? req.file.path : null,
      resolved: false,
    });

    await complaint.save();

    // ===== Send SMS to Admin =====
    const messageBody = `
🐄 New Complaint Received
Name: ${name}
Phone: ${phone}
Location: ${location}
Description: ${description}
`;

    await client.messages.create({
      body: messageBody,
      from: TWILIO_NUMBER,
      to: ADMIN_PHONE,
    });

    res.json({ message: "Complaint submitted successfully!" });
  } catch (err) {
    console.error("❌ Error submitting complaint:", err);
    res.status(500).json({ error: "Server error while submitting complaint." });
  }
});

// ===== GET: Fetch all complaints =====
router.get("/", async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.json(complaints);
  } catch (err) {
    console.error("❌ Error fetching complaints:", err);
    res.status(500).json({ error: "Server error while fetching complaints." });
  }
});

// ===== DELETE: Delete a complaint =====
router.delete("/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ error: "Complaint not found" });

    if (complaint.photo && fs.existsSync(complaint.photo)) {
      fs.unlinkSync(complaint.photo);
    }

    await Complaint.deleteOne({ _id: req.params.id });
    res.json({ message: "Complaint deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting complaint:", err);
    res.status(500).json({ error: "Server error while deleting complaint." });
  }
});

// ===== PATCH: Mark complaint as resolved =====
router.patch("/:id/resolve", async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ error: "Complaint not found" });

    complaint.resolved = true;
    await complaint.save();

    res.json({ message: "Complaint marked as resolved" });
  } catch (err) {
    console.error("❌ Error updating complaint:", err);
    res.status(500).json({ error: "Server error while updating complaint." });
  }
});

export default router;
