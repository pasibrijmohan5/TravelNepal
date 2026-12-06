
import nodemailer from 'nodemailer';

const sendVerificationEmail = async (email, verificationUrl) => {
    const smtpConfigured =
        process.env.SMTP_HOST &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASSWORD &&
        process.env.EMAIL_FROM;

    // Development mode: print verification link in terminal.
    if (!smtpConfigured) {
        if (process.env.NODE_ENV !== 'production') {
            console.log('\n====================================');
            console.log('TRAVELNEPAL EMAIL VERIFICATION');
            console.log('====================================');
            console.log('Recipient:', email);
            console.log('Verification URL:', verificationUrl);
            console.log('====================================\n');
            return;
        }

        throw new Error('Email service is not configured');
    }

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
        }
    });

    await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: email,
        subject: 'Verify your TravelNepal AI account',

        text: `
Welcome to TravelNepal AI!

Please verify your email address using this link:

${verificationUrl}

This verification link expires in 30 minutes.
`,

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                <h2>Welcome to TravelNepal AI!</h2>

                <p>Thank you for creating your TravelNepal AI account.</p>

                <p>Please verify your email address by clicking the button below.</p>

                <a
                    href="${verificationUrl}"
                    style="
                        display: inline-block;
                        padding: 12px 24px;
                        background-color: #0f766e;
                        color: white;
                        text-decoration: none;
                        border-radius: 6px;
                    "
                >
                    Verify My Email
                </a>

                <p>This verification link expires in 30 minutes.</p>

                <p>If you did not create this account, you can ignore this email.</p>

                <p>Regards,<br>TravelNepal AI Team</p>
            </div>
        `
    });
};

export default sendVerificationEmail;
