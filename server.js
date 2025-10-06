// =======================
// ✅ Imports & Setup
// =======================
import express from "express";
import session from "express-session";
import bcrypt from "bcryptjs";
import cors from "cors";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import twilio from "twilio";

// Load environment variables
dotenv.config();

// =======================
// ✅ Custom Modules
// =======================
import connectDB from "./backends/config/db.js";
import User from "./backends/models/User.js";

// Import routes
import authRoutes from "./backends/routes/authRoutes.js";
import donationRoutes from "./backends/routes/donationRoutes.js";
import eventRoutes from "./backends/routes/eventRoutes.js";
import registrationRoutes from "./backends/routes/registrationRoutes.js";
import complaintRoutes from "./backends/routes/complaintRoutes.js";
import twilioRoutes from "./backends/routes/twilioRoutes.js"; // optional Twilio routes

// =======================
// ✅ Initialize App
// =======================
const app = express();

// Create uploads folder if it doesn't exist
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
  console.log("✅ uploads/ folder created");
}

// Connect to MongoDB
await connectDB();

// =======================
// ✅ Middleware
// =======================
const allowedOrigins = [
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  process.env.FRONTEND_URL || "", // render frontend url if deployed
];
app.use(
  cors({
    origin: allowedOrigins.filter(Boolean),
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(uploadsDir));

// =======================
// ✅ Session
// =======================
app.use(
  session({
    secret: process.env.SESSION_SECRET || "supersecret",
    resave: false,
    saveUninitialized: false,
  })
);

// =======================
// ✅ Passport Google OAuth Setup
// =======================
app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL:
        process.env.GOOGLE_CALLBACK_URL ||
        "http://localhost:5000/auth/google/callback",
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        let user = await User.findOne({
          username: profile.emails[0].value,
          role: "people",
        });
        if (!user) {
          user = await User.create({
            username: profile.emails[0].value,
            passwordHash: "",
            role: "people",
          });
        }
        return done(null, user);
      } catch (err) {
        console.error("❌ GoogleStrategy error:", err);
        return done(err, null);
      }
    }
  )
);

passport.serializeUser((user, done) => done(null, user._id));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

// =======================
// ✅ Twilio Setup
// =======================
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

app.post("/api/send-sms", async (req, res) => {
  try {
    const { to, message } = req.body;
    const result = await twilioClient.messages.create({
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
      body: message,
    });
    res.json({ success: true, sid: result.sid });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// =======================
// ✅ Routes
// =======================
app.use("/auth", authRoutes);
app.use("/api/donations", donationRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/twilio", twilioRoutes);

// Google OAuth callback
app.get(
  "/auth/google/callback",
  passport.authenticate("google", { failureRedirect: "/login.html" }),
  (req, res) => {
    req.session.user = { id: req.user._id, role: req.user.role };
    const redirectURL = process.env.FRONTEND_URL
      ? `${process.env.FRONTEND_URL}/index.html`
      : "http://127.0.0.1:5500/index.html";
    res.redirect(redirectURL);
  }
);

// =======================
// ✅ Default & 404 Routes
// =======================
app.get("/", (req, res) => {
  res.json({ message: "✅ API is running successfully!" });
});

app.use((req, res) => {
  res.status(404).json({ message: "❌ Route not found" });
});

// =======================
// ✅ Start Server
// =======================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
