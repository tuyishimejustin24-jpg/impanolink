
const notificationTemplate = ({ name, title, message }) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; background: #f8fafc;">
      <div style="background: #ffffff; padding: 30px; border-radius: 12px;">
        <h2 style="color: #16a34a;">ImpanoLink</h2>

        <h3>Hello ${name || "User"},</h3>

        <h2>${title}</h2>

        <p>${message}</p>

        <p style="color: #64748b;">Thank you for using ImpanoLink.</p>
        <p style="color: #16a34a;">ImpanoLink Team</p>
      </div>
    </div>
  `;
};

module.exports = notificationTemplate;
