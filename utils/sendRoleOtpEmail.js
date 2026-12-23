require("dotenv").config();
const axios = require("axios");

const sendOtpEmail = async (to_email, otp, name) => {
  try {
    await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: {
          email: process.env.EMAIL_USER,
          name: "TrainYou",
        },
        to: [
          {
            email: to_email,
          },
        ],
        subject: "Your TrainYou Register Role OTP",
        htmlContent: `
<div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 10px; overflow: hidden; font-family: Arial, sans-serif; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">

  <div style="background: #111827; padding: 20px; text-align: center;">
    <h1 style="color: #ffffff; margin: 0;">TrainYou</h1>
    <p style="color: #9ca3af; margin: 5px 0 0;">Secure Login Verification</p>
  </div>

  <div style="padding: 30px;">
    <h2 style="color: #111827;">Hi ${name || "there"},</h2>
    <p style="color: #374151; font-size: 15px;">
      We received a request to set role in your TrainYou account.  
      Use the following One-Time Password to continue:
    </p>

    <div style="text-align: center; margin: 30px 0;">
      <span style="
        display: inline-block;
        background: #111827;
        color: #ffffff;
        font-size: 32px;
        letter-spacing: 6px;
        padding: 15px 30px;
        border-radius: 8px;
      ">
        ${otp}
      </span>
    </div>

    <p style="color: #374151; font-size: 14px;">
      This OTP is valid for <b>5 minutes</b>.  
      If you didn’t request this, you can safely ignore this email.
    </p>

    <p style="color: #6b7280; font-size: 13px; margin-top: 30px;">
      Thanks,<br/>
      <b>TrainYou Security Team</b>
    </p>
  </div>

  <div style="background: #f3f4f6; padding: 15px; text-align: center; font-size: 12px; color: #6b7280;">
    © ${new Date().getFullYear()} TrainYou. All rights reserved.
  </div>

</div>
`,
      },
      {
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("OTP email sent successfully");
  } catch (err) {
    throw new Error("Email service unavailable");
  }
};

module.exports = sendOtpEmail;