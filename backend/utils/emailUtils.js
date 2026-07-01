const nodemailer = require('nodemailer');

const createTransporter = () =>
  nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });

const sendTransactionEmail = async ({ to, name, type, amount, balance, transactionId }) => {
  if (!process.env.EMAIL_USER) return; // Skip if not configured
  const transporter = createTransporter();
  const typeLabel = type.charAt(0).toUpperCase() + type.slice(1);
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: `BankPro: ${typeLabel} of ₹${amount.toLocaleString('en-IN')} Successful`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#f9fafb;padding:24px;border-radius:12px">
        <h2 style="color:#1e40af">BankPro Transaction Alert</h2>
        <p>Dear <strong>${name}</strong>,</p>
        <p>Your transaction has been processed successfully.</p>
        <table style="width:100%;border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden">
          <tr style="background:#eff6ff"><td style="padding:12px;font-weight:bold">Transaction ID</td><td style="padding:12px">${transactionId}</td></tr>
          <tr><td style="padding:12px;font-weight:bold">Type</td><td style="padding:12px">${typeLabel}</td></tr>
          <tr style="background:#eff6ff"><td style="padding:12px;font-weight:bold">Amount</td><td style="padding:12px;color:${type==='withdrawal'?'#dc2626':'#16a34a'}">₹${amount.toLocaleString('en-IN')}</td></tr>
          <tr><td style="padding:12px;font-weight:bold">Balance After</td><td style="padding:12px">₹${balance.toLocaleString('en-IN')}</td></tr>
          <tr style="background:#eff6ff"><td style="padding:12px;font-weight:bold">Date & Time</td><td style="padding:12px">${new Date().toLocaleString('en-IN')}</td></tr>
        </table>
        <p style="color:#6b7280;font-size:12px;margin-top:24px">If you did not authorize this transaction, contact support immediately.</p>
        <p style="color:#6b7280;font-size:12px">© 2024 BankPro. This is an automated message.</p>
      </div>
    `,
  });
};

const sendWelcomeEmail = async ({ to, name }) => {
  if (!process.env.EMAIL_USER) return;
  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.EMAIL_FROM,
    to,
    subject: 'Welcome to BankPro! 🎉',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px">
        <h2 style="color:#1e40af">Welcome to BankPro, ${name}!</h2>
        <p>Your account has been created successfully. You can now create bank accounts, make deposits, transfers and more.</p>
        <p style="color:#6b7280;font-size:12px">© 2024 BankPro</p>
      </div>
    `,
  });
};

module.exports = { sendTransactionEmail, sendWelcomeEmail };
