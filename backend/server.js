require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 5000;
const DATA_FILE = path.join(__dirname, "data.json");

// ── Helpers ─────────────────────────────────────────────────────────────
function readData() {
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
}
function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ── Middleware ───────────────────────────────────────────────────────────
app.use(express.json());
app.use(
  cors({
    origin: [
        "https://arshit-portfolio.vercel.app",
        "https://arshit-portfolio-f4vlai5az-arshit-kumar-mittals-projects.vercel.app",
        "http://localhost:5500",
        "http://127.0.0.1:5500"
    ],
    credentials: true,
  })
);

// Rate limit contact form
const contactLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 5,
  message: { error: "Too many messages sent. Please wait 15 minutes." },
});

// Auth middleware
function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "No token" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ── Public Routes ────────────────────────────────────────────────────────

// GET all portfolio data
app.get("/api/portfolio", (req, res) => {
  try {
    res.json(readData());
  } catch {
    res.status(500).json({ error: "Failed to load portfolio data" });
  }
});

// POST contact form
app.post("/api/contact", contactLimit, async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: "Name, email and message are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email address." });
  }
  if (message.length > 2000) {
    return res.status(400).json({ error: "Message too long (max 2000 chars)." });
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Email to you
    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO,
      subject: `[Portfolio] ${subject || "New message"} — from ${name}`,
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#05050A;color:#F0EEF8;border-radius:12px;overflow:hidden">
          <div style="background:#0D0D1A;padding:24px 32px;border-bottom:1px solid rgba(255,255,255,0.07)">
            <h2 style="margin:0;color:#00E5C3;font-size:18px">New Portfolio Message</h2>
          </div>
          <div style="padding:28px 32px">
            <p><strong style="color:#B8A9FF">From:</strong> ${name} &lt;${email}&gt;</p>
            <p><strong style="color:#B8A9FF">Subject:</strong> ${subject || "—"}</p>
            <p><strong style="color:#B8A9FF">Message:</strong></p>
            <div style="background:#12122A;border-radius:8px;padding:16px;white-space:pre-wrap;line-height:1.7">${message}</div>
          </div>
        </div>
      `,
    });

    // Auto-reply to sender
    await transporter.sendMail({
      from: `"Arshit Mittal" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Got your message — Arshit Mittal",
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:0 auto;background:#05050A;color:#F0EEF8;border-radius:12px;overflow:hidden">
          <div style="background:#0D0D1A;padding:24px 32px;border-bottom:1px solid rgba(255,255,255,0.07)">
            <h2 style="margin:0;color:#00E5C3">Thanks, ${name}!</h2>
          </div>
          <div style="padding:28px 32px;line-height:1.8;color:#8886A0">
            <p>I've received your message and will get back to you within 24–48 hours.</p>
            <p>— Arshit Mittal</p>
            <hr style="border-color:rgba(255,255,255,0.07);margin:20px 0"/>
            <p style="font-size:12px">mittalarshit56@gmail.com · Jaipur, India</p>
          </div>
        </div>
      `,
    });

    res.json({ success: true, message: "Message sent successfully!" });
  } catch (err) {
    console.error("Email error:", err.message);
    res.status(500).json({ error: "Failed to send email. Please try again." });
  }
});

// ── Admin Auth ───────────────────────────────────────────────────────────

app.post("/api/admin/login", async (req, res) => {
  const { username, password } = req.body;
  const validUser = username === (process.env.ADMIN_USERNAME || "arshit");
  const validPass = password === (process.env.ADMIN_PASSWORD || "admin123");

  if (!validUser || !validPass) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = jwt.sign(
    { username },
    process.env.JWT_SECRET || "dev_secret",
    { expiresIn: "8h" }
  );
  res.json({ token, username });
});

// ── Admin Data Routes (protected) ───────────────────────────────────────

// Update entire portfolio data
app.put("/api/admin/portfolio", auth, (req, res) => {
  try {
    const current = readData();
    const updated = { ...current, ...req.body };
    writeData(updated);
    res.json({ success: true, data: updated });
  } catch {
    res.status(500).json({ error: "Failed to save data" });
  }
});

// Update a specific section
app.patch("/api/admin/portfolio/:section", auth, (req, res) => {
  const { section } = req.params;
  const allowed = ["hero", "stats", "skills", "experience", "projects", "achievements"];
  if (!allowed.includes(section)) {
    return res.status(400).json({ error: "Invalid section" });
  }
  try {
    const data = readData();
    data[section] = req.body;
    writeData(data);
    res.json({ success: true, section, data: data[section] });
  } catch {
    res.status(500).json({ error: "Failed to save section" });
  }
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Start ────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📬 Contact form: POST /api/contact`);
  console.log(`🔐 Admin login: POST /api/admin/login`);
  console.log(`📦 Portfolio data: GET /api/portfolio`);
});
