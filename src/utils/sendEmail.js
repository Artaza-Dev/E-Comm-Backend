import nodemailer from 'nodemailer';

export const sendMail = async (subject, content, email, type = 'TEXT') => {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.SENDEREMAIL,
      pass: process.env.EMAILPASSWORD,
    },
  });

  const mailOptions = {
    from: process.env.SENDEREMAIL,
    to: email,
    subject: subject,
    ...(type === 'HTML' ? { html: content } : { text: content }),
  };

  return await transporter.sendMail(mailOptions);
};
