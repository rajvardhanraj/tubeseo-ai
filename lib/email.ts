import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendOTPEmail(to: string, otp: string) {
  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #0a0a0f; border-radius: 16px; overflow: hidden; border: 1px solid #2d2d3d;">
      <div style="background: linear-gradient(135deg, #8b5cf6, #d946ef); padding: 32px; text-align: center;">
        <h1 style="margin: 0; color: #fff; font-size: 24px; font-weight: 700;">TubeSEO AI</h1>
        <p style="margin: 8px 0 0; color: rgba(255,255,255,0.85); font-size: 14px;">Password Reset</p>
      </div>
      <div style="padding: 32px;">
        <p style="color: #d1d5db; font-size: 15px; line-height: 1.6; margin: 0 0 24px;">
          You requested a password reset. Use the verification code below to proceed. This code expires in <strong style="color: #fff;">10 minutes</strong>.
        </p>
        <div style="background: #1a1a2e; border: 1px solid #2d2d3d; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 24px;">
          <span style="font-size: 36px; font-weight: 700; letter-spacing: 8px; color: #a78bfa;">${otp}</span>
        </div>
        <p style="color: #6b7280; font-size: 13px; line-height: 1.5; margin: 0;">
          If you didn't request this, you can safely ignore this email. Your password will not change.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"TubeSEO AI" <${process.env.SMTP_USER}>`,
    to,
    subject: "Your Password Reset Code - TubeSEO AI",
    html,
  });
}
