
require('dotenv').config();

// Escape user input before inserting it into HTML
const escapeHTML = (value) => {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

const handleContactEmails = async (name, email, phone, message) => {

    const apiKey = process.env.RESEND_API_KEY;
    const senderEmail = process.env.RESEND_FROM_EMAIL;
    const receiverEmail = process.env.RECEIVER_EMAIL;

    if (!apiKey || !senderEmail || !receiverEmail) {
        throw new Error('Missing Resend environment variables.');
    }

    const safeName = escapeHTML(name);
    const safeEmail = escapeHTML(email);
    const safePhone = escapeHTML(phone);
    const safeMessage = escapeHTML(message).replace(/\n/g, '<br>');

    // 1. EMAIL TEMPLATE FOR THE OWNER

    const adminHtmlTemplate = `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; padding: 30px; border-radius: 12px; background-color: #ffffff;">
            <h2 style="color: #D9772F; margin-top: 0; font-size: 24px;">New Project Inquiry | SAROH</h2>

            <p style="color: #555; font-size: 16px;">You have received a new message from the website contact form.</p>

            <hr style="border: none; border-top: 1px solid #eeeeee; margin: 25px 0;">

            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 8px 0; color: #888; width: 120px;"><strong>Name:</strong></td>
                    <td style="padding: 8px 0; color: #333;">${safeName}</td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #888;"><strong>Email:</strong></td>
                    <td style="padding: 8px 0;">
                        <a href="mailto:${safeEmail}" style="color: #D9772F; text-decoration: none;">${safeEmail}</a>
                    </td>
                </tr>
                <tr>
                    <td style="padding: 8px 0; color: #888;"><strong>Phone:</strong></td>
                    <td style="padding: 8px 0;">
                        <a href="tel:${safePhone}" style="color: #D9772F; text-decoration: none;">${safePhone}</a>
                    </td>
                </tr>
            </table>

            <h3 style="color: #333; margin-top: 25px; font-size: 16px;">Message / Vision:</h3>

            <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; color: #444; line-height: 1.6; border-left: 4px solid #D9772F;">
                ${safeMessage}
            </div>

            <p style="margin-top: 40px; font-size: 12px; color: #aaaaaa; text-align: center;">
                This is an automated notification from the SAROH website.
            </p>
        </div>
    `;

    // 2. AUTO-REPLY TEMPLATE FOR THE CLIENT

    const clientHtmlTemplate = `
        <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #050505; color: #ffffff; border-radius: 12px; border: 1px solid #1a1a1a;">

            <h2 style="color: #D9772F; margin-top: 0; font-size: 24px; letter-spacing: 1px;">SAROH</h2>

            <p style="font-size: 16px; line-height: 1.6; color: #cccccc; margin-top: 20px;">
                Hi ${safeName},
            </p>

            <p style="font-size: 16px; line-height: 1.6; color: #cccccc;">
                Thank you for reaching out to us. We have successfully received your inquiry regarding your vision.
            </p>

            <p style="font-size: 16px; line-height: 1.6; color: #cccccc;">
                At SAROH, we deeply value every connection and are excited to review your ideas. Our lead architect will carefully read through your message and get back to you within the next 24 to 48 hours to discuss the next steps.
            </p>

            <p style="font-size: 16px; line-height: 1.6; color: #cccccc; margin-top: 30px;">
                Warm regards,<br><strong>The SAROH Team</strong>
            </p>

            <hr style="border: none; border-top: 1px solid #333333; margin: 30px 0;">

            <p style="font-size: 12px; color: #666666; text-align: center;">
                You are receiving this email because you submitted a contact form on our website.<br>
                Please do not reply directly to this automated email.
            </p>
        </div>
    `;

    // 3. RESEND EMAIL FUNCTION

    const sendEmail = async (to, subject, html, replyTo) => {

        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                from: `SAROH Studio <${senderEmail}>`,
                to: [to],
                subject: subject,
                html: html,
                ...(replyTo ? { reply_to: replyTo } : {})
            })
        });

        const result = await response.json();

        if (!response.ok) {
            console.error('Resend API Error:', result);
            throw new Error(result.message || 'Email delivery failed.');
        }

        console.log('Email accepted by Resend:', result.id);

        return result;
    };

    // 4. SEND BOTH EMAILS

    await Promise.all([
        sendEmail(
            receiverEmail,
            `New SAROH Inquiry from ${name}`,
            adminHtmlTemplate,
            email
        ),

        sendEmail(
            email,
            'Thank you for reaching out to SAROH',
            clientHtmlTemplate
        )
    ]);

};

module.exports = handleContactEmails;
