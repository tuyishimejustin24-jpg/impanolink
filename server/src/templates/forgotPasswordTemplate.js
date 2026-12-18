
const forgotPasswordTemplate = (resetLink) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; background: #f8fafc;">
      <div style="background: #ffffff; padding: 30px; border-radius: 12px;">
        <h2 style="color: #16a34a;">ImpanoLink</h2>

        <h3>Password Reset Request</h3>

        <p>You requested to reset your ImpanoLink password.</p>

        <p>Click the button below to create a new password:</p>

        <a href="${resetLink}"
           style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
          Reset Password
        </a>

        <p>If you did not request this, you can ignore this email.</p>

        <p style="color: #64748b;">ImpanoLink Team</p>
      </div>
    </div>
  `;
};

module.exports = forgotPasswordTemplate;
