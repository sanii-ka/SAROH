
const express = require('express');
const cors = require('cors');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const handleContactEmails = require('./services/email');

const app = express();
const PORT = process.env.PORT || 3000;

// Trust Render's reverse proxy
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check route
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'SAROH backend is running'
    });
});

// Contact form rate limiter
const formLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        error: "Too many requests from this IP, please try again after 15 minutes."
    }
});

app.use(express.static(path.join(__dirname, '../frontend')));

// Contact form API
app.post('/api/contact', formLimiter, async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        if (!name || !email || !phone || !message) {
            return res.status(400).json({
                error: 'All fields are required.'
            });
        }

        // 1. Send data to Google Sheets
        try {
            const sheetResponse = await fetch(
                process.env.GOOGLE_SHEET_WEBHOOK_URL,
                {
                    method: 'POST',
                    body: JSON.stringify({
                        name,
                        email,
                        phone,
                        message
                    }),
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            const sheetData = await sheetResponse.text();
            console.log('Google Sheets Reply:', sheetData);

        } catch (sheetError) {
            console.error('Google Sheets Error:', sheetError);
        }

        // 2. Send automated emails
        await handleContactEmails(name, email, phone, message);

        res.status(200).json({
            success: 'Message received successfully! We will be in touch.'
        });

    } catch (error) {
        console.error('Server Error:', error);

        res.status(500).json({
            error: 'An internal server error occurred.'
        });
    }
});

// Serve frontend pages
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`SAROH Server running on port ${PORT}`);
});
