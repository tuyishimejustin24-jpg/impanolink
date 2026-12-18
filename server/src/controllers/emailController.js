
const sendEmail = require("../utils/sendEmail");

const forgotPasswordTemplate = require("../templates/forgotPasswordTemplate");
const notificationTemplate = require("../templates/notificationTemplate");

// Send Forgot Password Email
const sendForgotPasswordEmail = async (email, name, resetLink) => {
  return await sendEmail({
    to: email,
    subject: "Reset Your ImpanoLink Password",
    html: forgotPasswordTemplate(resetLink),
    text: `Hello ${name || "User"}, use this link to reset your password: ${resetLink}`,
  });
};

// Send Notification Email
const sendNotificationEmail = async (email, name, title, message) => {
  return await sendEmail({
    to: email,
    subject: title,
    html: notificationTemplate({
      name,
      title,
      message,
    }),
    text: `${title}\n\n${message}`,
  });
};

module.exports = {
  sendForgotPasswordEmail,
  sendNotificationEmail,
};
