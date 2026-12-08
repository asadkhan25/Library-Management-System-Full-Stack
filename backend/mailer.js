// mailer.js - Email service using Nodemailer with Gmail SMTP
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter lazily so cold starts without SMTP config stay clean
let cachedTransporter = null;

function getTransporter() {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        return null;
    }
    if (!cachedTransporter) {
        cachedTransporter = nodemailer.createTransport({
            service: 'gmail',
            host: 'smtp.gmail.com',
            port: 587,
            secure: false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_APP_PASSWORD
            }
        });
    }
    return cachedTransporter;
}

/**
 * Send password reset email
 * @param {string} toEmail - Recipient email address
 * @param {string} resetToken - Password reset token
 * @param {string} adminEmail - Admin's email for reference
 * @param {string} [frontendUrl] - Base URL for the frontend reset page
 */
export async function sendPasswordResetEmail(toEmail, resetToken, adminEmail, frontendUrl) {
    const transporter = getTransporter();
    if (!transporter) {
        return { success: false, error: 'Email service is not configured' };
    }

    const baseUrl = (
        frontendUrl ||
        process.env.FRONTEND_URL ||
        (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:5173')
    ).replace(/\/$/, '');
    const resetLink = `${baseUrl}/reset-password/${resetToken}`;

    const mailOptions = {
        from: {
            name: 'Library Management System',
            address: process.env.EMAIL_USER
        },
        to: toEmail,
        subject: '🔐 Password Reset Request - Library Management System',
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
          }
          .header {
            background: linear-gradient(135deg, #00d4ff 0%, #0099ff 100%);
            color: white;
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            margin: 0;
            font-size: 28px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
          }
          .content {
            padding: 40px 30px;
            color: #333;
          }
          .content h2 {
            color: #0099ff;
            margin-top: 0;
          }
          .reset-button {
            display: inline-block;
            background: linear-gradient(135deg, #00d4ff 0%, #0099ff 100%);
            color: white;
            text-decoration: none;
            padding: 15px 40px;
            border-radius: 50px;
            font-weight: bold;
            font-size: 16px;
            margin: 20px 0;
            box-shadow: 0 5px 15px rgba(0,153,255,0.3);
            transition: transform 0.2s;
          }
          .reset-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 7px 20px rgba(0,153,255,0.4);
          }
          .info-box {
            background: #f0f8ff;
            border-left: 4px solid #0099ff;
            padding: 15px;
            margin: 20px 0;
            border-radius: 5px;
          }
          .footer {
            background: #f5f5f5;
            padding: 20px;
            text-align: center;
            color: #666;
            font-size: 14px;
          }
          .warning {
            color: #ff6b6b;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📚 Library Management System</h1>
          </div>
          
          <div class="content">
            <h2>Password Reset Request</h2>
            <p>Hello Admin,</p>
            <p>We received a request to reset the password for your admin account: <strong>${adminEmail}</strong></p>
            
            <p>Click the button below to reset your password:</p>
            
            <div style="text-align: center;">
              <a href="${resetLink}" class="reset-button">Reset Password</a>
            </div>
            
            <div class="info-box">
              <p><strong>⏰ Important:</strong></p>
              <ul>
                <li>This link will expire in <strong>1 hour</strong></li>
                <li>This link can only be used <strong>once</strong></li>
                <li>If you didn't request this, please ignore this email</li>
              </ul>
            </div>
            
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #0099ff; font-size: 14px;">
              ${resetLink}
            </p>
            
            <p class="warning">⚠️ Never share this link with anyone!</p>
          </div>
          
          <div class="footer">
            <p>This is an automated email from Library Management System</p>
            <p>© ${new Date().getFullYear()} Library Management System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Password reset email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Error sending email:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Send password reset success confirmation email
 * @param {string} toEmail - Recipient email address
 * @param {string} adminEmail - Admin's email
 */
export async function sendPasswordResetSuccessEmail(toEmail, adminEmail) {
    const transporter = getTransporter();
    if (!transporter) {
        return { success: false, error: 'Email service is not configured' };
    }

    const mailOptions = {
        from: {
            name: 'Library Management System',
            address: process.env.EMAIL_USER
        },
        to: toEmail,
        subject: '✅ Password Successfully Reset - Library Management System',
        html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            margin: 0;
            padding: 20px;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
          }
          .header {
            background: linear-gradient(135deg, #00d4ff 0%, #0099ff 100%);
            color: white;
            padding: 30px;
            text-align: center;
          }
          .content {
            padding: 40px 30px;
            color: #333;
          }
          .success-icon {
            text-align: center;
            font-size: 60px;
            margin: 20px 0;
          }
          .footer {
            background: #f5f5f5;
            padding: 20px;
            text-align: center;
            color: #666;
            font-size: 14px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📚 Library Management System</h1>
          </div>
          
          <div class="content">
            <div class="success-icon">✅</div>
            <h2 style="text-align: center; color: #00c853;">Password Reset Successful!</h2>
            <p>Hello Admin,</p>
            <p>Your password for <strong>${adminEmail}</strong> has been successfully reset.</p>
            <p>You can now login with your new password.</p>
            <p style="margin-top: 30px;">If you did not make this change, please contact support immediately.</p>
          </div>
          
          <div class="footer">
            <p>This is an automated email from Library Management System</p>
            <p>© ${new Date().getFullYear()} Library Management System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('✅ Success confirmation email sent:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('❌ Error sending confirmation email:', error);
        return { success: false, error: error.message };
    }
}

export default getTransporter;
