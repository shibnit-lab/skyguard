require('dotenv').config();
const nodemailer = require('nodemailer');

const sendTestEmail = async () => {
    console.log("------------------------------------------");
    console.log("📧 TESTING EMAIL CONFIGURATION...");
    console.log(`From: ${process.env.EMAIL_USER}`);
    console.log("------------------------------------------");

    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.EMAIL_USER, // Sending to yourself to test
            subject: 'SkyGuard Test Email',
            text: 'If you see this, your email configuration is WORKING PERFECTLY!',
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ SUCCESS! Email sent to ${process.env.EMAIL_USER}`);
        console.log(`Message ID: ${info.messageId}`);
        console.log("------------------------------------------");
        console.log("👉 CHECK YOUR INBOX (AND SPAM FOLDER) NOW!");
        console.log("------------------------------------------");

    } catch (error) {
        console.error("❌ FAILED TO SEND EMAIL");
        console.error(error);
        console.log("------------------------------------------");
        console.log("\n⚠️ TROUBLESHOOTING:");
        console.log("1. Check if 'EMAIL_USER' is correct in .env");
        console.log("2. Check if 'EMAIL_PASS' is your 16-char App Password (NOT your login password)");
        console.log("3. Make sure you SAVED the .env file");
    }
};

sendTestEmail();
