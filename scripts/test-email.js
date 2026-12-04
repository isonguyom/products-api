require("dotenv").config();

const { sendEmail } = require("../config/email");

async function testEmail() {
  try {
    const result = await sendEmail({
      to: process.env.SMTP_USER,
      subject: "Products API - Email Test",
      text: "Your Gmail SMTP email integration is working.",
      html: `
        <h2>Email Integration Successful</h2>
        <p>Your Products API can now send emails using Nodemailer and Gmail.</p>
      `,
    });

    console.log("Email sent successfully:", result.messageId);
  } catch (error) {
    console.error("Email delivery failed:", error.message);
  }
}

testEmail();