import sgMail from "@sendgrid/mail";

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const sendEmail = async (options) => {
  if (!process.env.EMAIL_FROM) {
    throw new Error("EMAIL_FROM is not defined");
  }

  const msg = {
    to: options.to,
    from: process.env.EMAIL_FROM,
    subject: options.subject,
    html: options.html,
  };

  return sgMail.send(msg);
};

export default sendEmail;
