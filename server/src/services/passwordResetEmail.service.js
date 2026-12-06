
import nodemailer from 'nodemailer';

const sendPasswordResetEmail = async (email, resetUrl) => {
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
        subject: 'TravelNepal AI - Password Reset',

        text: `
Hello,

We received a request to reset your TravelNepal AI password.

Use the following link to reset your password:

${resetUrl}

This link expires in 15 minutes.

If you did not request this password reset, you can ignore this email.
        `,

        html: `
            <h2>TravelNepal AI Password Reset</h2>

            <p>We received a request to reset your password.</p>

            <p>
                <a href="${resetUrl}">
                    Reset Your Password
                </a>
            </p>

            <p>This link expires in 15 minutes.</p>

            <p>If you did not request this, ignore this email.</p>
        `
    });
};

export default sendPasswordResetEmail;
