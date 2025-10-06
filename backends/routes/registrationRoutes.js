import express from "express";
import Registration from "../models/Registration.js";

const router = express.Router();

// ===== POST: Register for Event =====
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, eventId } = req.body;

    if (!name || !email || !phone || !eventId) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const registration = new Registration({
      name,
      email,
      phone,
      eventId,
    });

    await registration.save();
    res.json({ message: "Registration successful!" });
  } catch (err) {
    console.error("❌ Error registering user:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ===== GET: List all registrations =====
router.get("/", async (req, res) => {
  try {
    const registrations = await Registration.find().sort({ createdAt: -1 });
    res.json(registrations);
  } catch (err) {
    console.error("❌ Error fetching registrations:", err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
