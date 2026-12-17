const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail', 
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const handleContactEmails = async (name, email, phone, message) => {
    
    // 1. EMAIL TEMPLATE FOR THE SINGLE OWNER
    const adminHtmlTemplate = `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; padding: 30px; border-radius: 12px; background-color: #ffffff;">
            <h2 style="color: #D9772F; margin-top: 0; font-size: 24px;">New Project Inquiry | SAROH</h2>
            <p style="color: #555; font-size: 16px;">You have received a new message from the website contact form.</p>
            <hr style="border: none; border-top: 1px solid #eeeeee; margin: 25px 0;">
            <table style="width: 100%; border-collapse: collapse;">
                <tr><td style="padding: 8px 0; color: #888; width: 120px;"><strong>Name:</strong></td><td style="padding: 8px 0; color: #333;">${name}</td></tr>
                <tr><td style="padding: 8px 0; color: #888;"><strong>Email:</strong></td><td style="padding: 8px 0;"><a href="mailto:${email}" style="color: #D9772F; text-decoration: none;">${email}</a></td></tr>
                <tr><td style="padding: 8px 0; color: #888;"><strong>Phone:</strong></td><td style="padding: 8px 0;"><a href="tel:${phone}" style="color: #D9772F; text-decoration: none;">${phone}</a></td></tr>
            </table>
            <h3 style="color: #333; margin-top: 25px; font-size: 16px;">Message / Vision:</h3>
            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; color: #444; line-height: 1.6; border-left: 4px solid #D9772F;">
                ${message.replace(/\n/g, '<br>')}
            </div>
            <p style="margin-top: 40px; font-size: 12px; color: #aaaaaa; text-align: center;">This is an automated notification from the SAROH website.</p>
        </div>
    `;

    const adminMailOptions = {
        from: `"SAROH Website" <${process.env.EMAIL_USER}>`,
        // 👇 This now points to the single email defined in your new .env file
        to: process.env.RECEIVER_EMAIL, 
        subject: `New SAROH Inquiry from ${name}`,
        html: adminHtmlTemplate,
        replyTo: email 
    };

    // 2. AUTO-REPLY TEMPLATE FOR THE CLIENT
    const clientHtmlTemplate = `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #050505; color: #ffffff; border-radius: 12px; border: 1px solid #1a1a1a;">
            <h2 style="color: #D9772F; margin-top: 0; font-size: 24px; letter-spacing: 1px;">SAROH</h2>
            <p style="font-size: 16px; line-height: 1.6; color: #cccccc; margin-top: 20px;">Hi ${name},</p>
            <p style="font-size: 16px; line-height: 1.6; color: #cccccc;">Thank you for reaching out to us. We have successfully received your inquiry regarding your vision.</p>
            <p style="font-size: 16px; line-height: 1.6; color: #cccccc;">At SAROH, we deeply value every connection and are excited to review your ideas. Our lead architect will carefully read through your message and get back to you within the next 24 to 48 hours to discuss the next steps.</p>
            <p style="font-size: 16px; line-height: 1.6; color: #cccccc; margin-top: 30px;">Warm regards,<br><strong>The SAROH Team</strong></p>
            <hr style="border: none; border-top: 1px solid #333333; margin: 30px 0;">
            <p style="font-size: 12px; color: #666666; text-align: center;">You are receiving this email because you submitted a contact form on our website.<br>Please do not reply directly to this automated email.</p>
        </div>
    `;

    const clientMailOptions = {
        from: `"SAROH Studio" <${process.env.EMAIL_USER}>`,
        to: email, 
        subject: `Thank you for reaching out to SAROH`,
        html: clientHtmlTemplate
    };

    // 3. SEND BOTH EMAILS AT THE SAME TIME
    await Promise.all([
        transporter.sendMail(adminMailOptions),
        transporter.sendMail(clientMailOptions)
    ]);
};

module.exports = handleContactEmails;