require("dotenv").config();
const axios = require("axios");

const sendResetPasswordMail = async (email, link) => {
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
            email,
          },
        ],
        subject: "Reset your paswword",
        htmlContent: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset Password - Train You</title>
</head>

<body style="margin:0; padding:0; background-color:#f9fafb; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial;">

  <table width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center" style="padding:48px 16px;">

        <!-- Card -->
        <table width="100%" max-width="480px" cellpadding="0" cellspacing="0"
          style="background:#ffffff; border-radius:12px; padding:32px; box-shadow:0 10px 20px rgba(0,0,0,0.08);">

          <!-- Header -->
          <tr>
            <td align="center">
              <h1 style="margin:0; font-size:24px; font-weight:700; color:#4f46e5;">
                Train You
              </h1>
              <p style="margin-top:8px; font-size:14px; color:#6b7280;">
                Learn. Grow. Succeed.
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding-top:24px;">
              <h2 style="font-size:18px; font-weight:600; color:#111827;">
                Reset your password
              </h2>

              <p style="margin-top:8px; font-size:14px; line-height:1.6; color:#374151;">
                We received a request to reset your password for your
                <strong>Train You</strong> account.
                Click the button below to set a new password.
              </p>
            </td>
          </tr>

          <!-- Button -->
          <tr>
            <td align="center" style="padding:28px 0;">
              <a href="${link}"
                style="background:#4f46e5; color:#ffffff; text-decoration:none;
                       padding:14px 32px; border-radius:8px; font-size:14px;
                       font-weight:600; display:inline-block;">
                Reset Password
              </a>
            </td>
          </tr>

          <!-- Info -->
          <tr>
            <td>
              <p style="font-size:13px; color:#6b7280; line-height:1.6;">
                This password reset link will expire in
                <strong>15 minutes</strong>.
                If you did not request this, please ignore this email.
              </p>
            </td>
          </tr>

          <!-- Fallback Link -->
          <tr>
            <td style="padding-top:16px;">
              <p style="font-size:12px; color:#9ca3af; word-break:break-all;">
                If the button doesn’t work, copy and paste this link into your browser:
                <br />
                <a href="${link}" style="color:#4f46e5;">${link}</a>
              </p>
            </td>
          </tr>

        </table>

        <!-- Footer -->
        <p style="margin-top:24px; font-size:12px; color:#9ca3af;">
          © ${new Date().getFullYear()} Train You. All rights reserved.
        </p>

      </td>
    </tr>
  </table>

</body>
</html>
`,
      },
      {
        headers: {
          "api-key": process.env.BREVO_API_KEY,
          "Content-Type": "application/json",
        },
      },
    );
    console.log("Reset link sent successfully");
  } catch (err) {
    console.log(err)
    // throw new Error("Email service unavailable");
  }
};
module.exports = sendResetPasswordMail;
