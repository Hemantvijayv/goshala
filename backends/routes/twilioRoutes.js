import express from "express";
import twilio from "twilio";

const router = express.Router();

const client = new twilio.Twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Example: send SMS
router.post("/send", async (req, res) => {
  try {
    const { to, message } = req.body;
    if (!to || !message)
      return res.status(400).json({ error: "Missing to or message" });

    await client.messages.create({
      body: message,
      from: process.env.TWILIO_NUMBER,
      to,
    });

    res.json({ message: "SMS sent successfully!" });
  } catch (err) {
    console.error("❌ Error sending SMS:", err);
    res.status(500).json({ error: "Failed to send SMS" });
  }
});

export default router;
