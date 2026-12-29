const express = require("express");
const ContactMessage = require("../models/ContactMessage");
const sendEmail = require("../utils/sendEmail");

const router = express.Router();

router.post("/", async (req, res) => {
  const body =
    req.body && typeof req.body === "object" && !Array.isArray(req.body)
      ? req.body
      : {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string"
      ? body.email.trim().toLowerCase()
      : "";
  const message =
    typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 100) {
    return res.status(400).json({
      error: "Name must contain between 1 and 100 characters.",
    });
  }
  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  if (!message || message.length > 5000) {
    return res.status(400).json({
      error: "Message must contain between 1 and 5000 characters.",
    });
  }

  try {
    const contactMessage = await ContactMessage.create({
      name,
      email,
      message,
    });
    const contactEmail =
      process.env.CONTACT_EMAIL ||
      (process.env.ADMIN_EMAILS || "").split(",")[0].trim();
    let emailSent = false;

    if (contactEmail && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      try {
        await sendEmail({
          to: contactEmail,
          subject: "ImpanoLink contact message",
          text: `From: ${name}\nEmail: ${email}\n\n${message}`,
        });
        emailSent = true;
        try {
          await ContactMessage.updateOne(
            { _id: contactMessage._id },
            { $set: { email_sent: true } }
          );
        } catch (statusError) {
          console.error(
            "Record contact email status error:",
            statusError.message
          );
        }
      } catch (emailError) {
        console.error("Contact message email error:", emailError.message);
      }
    }

    return res.status(201).json({
      message: "Your message was saved successfully.",
      email_sent: emailSent,
    });
  } catch (error) {
    console.error("Save contact message error:", error.message);
    return res.status(500).json({
      error: "We could not save your message. Please try again.",
    });
  }
});

module.exports = router;
