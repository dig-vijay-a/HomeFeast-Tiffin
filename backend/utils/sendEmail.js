const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // In a real application, you would configure this with a real SMTP provider (e.g. SendGrid, Mailgun)
  // For this development/mock phase, we will log the email to the console to simulate sending.
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'sandbox.smtp.mailtrap.io',
    port: process.env.SMTP_PORT || 2525,
    auth: {
      user: process.env.SMTP_EMAIL || 'user',
      pass: process.env.SMTP_PASSWORD || 'password'
    }
  });

  const message = {
    from: `${process.env.FROM_NAME || 'HomeFeast'} <${process.env.FROM_EMAIL || 'noreply@homefeast.com'}>`,
    to: options.email,
    subject: options.subject,
    text: options.message
  };

  if (process.env.NODE_ENV !== 'production' && !process.env.SMTP_HOST) {
    console.log('================= MOCK EMAIL SENT =================');
    console.log(`To: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Message: \n${options.message}`);
    console.log('===================================================');
    return;
  }

  const info = await transporter.sendMail(message);
  console.log('Message sent: %s', info.messageId);
};

module.exports = sendEmail;
