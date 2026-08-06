import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendOtpEmail(email: string, otp: string): Promise<void> {
  const fromName = process.env.SMTP_FROM_NAME || "MyStore";
  const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

  const htmlTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Your Verification Code</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f4f4f7; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color: #f4f4f7; padding: 40px 0;">
        <tr>
          <td align="center">
            <table role="presentation" width="480" cellspacing="0" cellpadding="0" style="background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07); overflow: hidden;">
              <!-- Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%); padding: 32px 40px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -0.5px;">
                    ${fromName}
                  </h1>
                </td>
              </tr>
              <!-- Body -->
              <tr>
                <td style="padding: 40px;">
                  <h2 style="color: #1a1a2e; margin: 0 0 12px 0; font-size: 20px; font-weight: 600;">
                    Verify Your Email
                  </h2>
                  <p style="color: #6b7280; margin: 0 0 28px 0; font-size: 15px; line-height: 1.6;">
                    Enter this verification code to sign in to your account. This code expires in ${process.env.OTP_EXPIRY_MINUTES || 5} minutes.
                  </p>
                  <!-- OTP Code -->
                  <div style="background: linear-gradient(135deg, #f8f7ff 0%, #f0eeff 100%); border: 2px dashed #c7d2fe; border-radius: 12px; padding: 24px; text-align: center; margin: 0 0 28px 0;">
                    <span style="font-size: 36px; font-weight: 700; letter-spacing: 12px; color: #4F46E5; font-family: 'Courier New', monospace;">
                      ${otp}
                    </span>
                  </div>
                  <p style="color: #9ca3af; margin: 0; font-size: 13px; line-height: 1.5;">
                    If you didn't request this code, you can safely ignore this email. Someone may have entered your email address by mistake.
                  </p>
                </td>
              </tr>
              <!-- Footer -->
              <tr>
                <td style="background-color: #f9fafb; padding: 20px 40px; text-align: center; border-top: 1px solid #f3f4f6;">
                  <p style="color: #9ca3af; margin: 0; font-size: 12px;">
                    &copy; ${new Date().getFullYear()} ${fromName}. All rights reserved.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: email,
    subject: `${otp} is your ${fromName} verification code`,
    html: htmlTemplate,
    text: `Your verification code is: ${otp}. This code expires in ${process.env.OTP_EXPIRY_MINUTES || 5} minutes.`,
  });
}
