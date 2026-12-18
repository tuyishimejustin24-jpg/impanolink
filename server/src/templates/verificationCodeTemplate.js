
const verificationCodeTemplate = ({ name, code }) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; background: #f8fafc;">
      <div style="background: #ffffff; padding: 30px; border-radius: 12px;">
        <h2 style="color: #16a34a;">ImpanoLink</h2>

        <h3>Hello ${name || "User"},</h3>

        <p>Use the verification code below to verify your email address:</p>

        <div style="background: #f0fdf4; padding: 18px; text-align: center; border-radius: 8px;">
          <h1 style="color: #16a34a; letter-spacing: 8px;">${code}</h1>
        </div>

        <p>This code expires in 10 minutes.</p>

        <p>If you did not request this code, you can ignore this email.</p>

        <p style="color: #16a34a;">ImpanoLink Team</p>
      </div>
    </div>
  `;
};

module.exports = verificationCodeTemplate;
