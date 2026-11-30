import nodemailer from "nodemailer";

const getTransporter = () => {
  const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
  if (GMAIL_USER || GMAIL_APP_PASSWORD) {
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
      const error = new Error(
        "Gmail email is not configured. Set both GMAIL_USER and GMAIL_APP_PASSWORD in backend/.env."
      );
      error.statusCode = 503;
      throw error;
    }

    return nodemailer.createTransport({
      service: "gmail",
      auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD.replace(/\s/g, "") },
    });
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASSWORD) {
    const error = new Error(
      "Email is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD for Gmail, or configure SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASSWORD."
    );
    error.statusCode = 503;
    throw error;
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
};

export const sendEmail = async ({ to, subject, text, html }) => {
  const transporter = getTransporter();
  return transporter.sendMail({
    from:
      process.env.GMAIL_USER ||
      process.env.SMTP_FROM ||
      process.env.SMTP_USER,
    to,
    subject,
    text,
    html,
  });
};
