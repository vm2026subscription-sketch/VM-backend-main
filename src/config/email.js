import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host:"smtp.gmail.com",
  port:587,
  secure: false, // Use true for port 465, false for port 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Send an email using async/await
const sendEmail=async () => {
  try{
    const info = await transporter.sendMail({
    from: `"VidyarthMitra" <${process.env.EMAIL_USER}>`,
    to: "shubh@gmail.com",
    subject: "Hello ✔",
    text: "Hello world?", // Plain-text version of the message
    html: "<b>Hello world?</b>", // HTML version of the message
  });
}
catch(err){
    console.log("Error sending email: ",err);
}
}