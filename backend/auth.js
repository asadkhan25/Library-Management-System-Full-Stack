// auth.js - Admin authentication with JWT, bcrypt, and PostgreSQL database
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getAdminByEmail } from './database.js';

// Secret key for JWT (set JWT_SECRET in production environment variables)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

// Validate admin credentials against PostgreSQL database
export async function validateAdmin(email, password) {
    try {
        // Query database for admin by email (async)
        const admin = await getAdminByEmail(email);

        if (!admin) return null;

        // Compare password with hashed password from database
        const isValid = await bcrypt.compare(password, admin.password);
        return isValid ? { email: admin.email, id: admin.id } : null;
    } catch (error) {
        console.error('Error validating admin:', error);
        return null;
    }
}

// Generate JWT token
export function generateToken(email, extraClaims = {}) {
    return jwt.sign(
        { email, ...extraClaims },
        JWT_SECRET,
        { expiresIn: '24h' }
    );
}

// Verify JWT token middleware
export function verifyToken(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid or expired token' });
    }
}

// Generate password reset token (cryptographically secure random token)
export function generatePasswordResetToken() {
    return crypto.randomBytes(32).toString('hex');
}

