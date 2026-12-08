// server.js
import express from "express";
import * as Books from "./books.js";
import * as Members from "./members.js";
import * as Borrow from "./borrow.js";
import { validateAdmin, generateToken, generatePasswordResetToken } from "./auth.js";
import pool, {
  isDatabaseConfigured,
  saveToken,
  deleteToken,
  getAllTokens,
  getAdminByEmail,
  createAdmin,
  savePasswordResetToken,
  validatePasswordResetToken,
  markPasswordResetTokenAsUsed,
  updateAdminPassword
} from "./database.js";
import { sendPasswordResetEmail, sendPasswordResetSuccessEmail } from "./mailer.js";

const app = express();


// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    databaseConfigured: isDatabaseConfigured()
  });
});

// ---------------------------
// AUTHENTICATION
// ---------------------------

// Instant Demo Login for portfolio visitors (works with or without a database)
app.post("/api/demo-login", (req, res) => {
  const demoEmail = "Demo Admin";
  const token = generateToken("demo@lms.portfolio", { isDemo: true });
  return res.json({
    success: true,
    email: demoEmail,
    token,
    isDemo: true
  });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "email and password required" });
  }

  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      success: false,
      message: "Database is not configured. Please use the Live Demo or configure DATABASE_URL."
    });
  }

  const admin = await validateAdmin(email, password);
  if (admin) {
    const token = generateToken(admin.email);

    // Save token to database with 24-hour expiration
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
    await saveToken(admin.id, token, expiresAt);

    return res.json({ success: true, email: admin.email, token });
  }

  res.status(401).json({ success: false, message: "Invalid credentials" });
});

// Signup endpoint - register new admin
app.post("/api/signup", async (req, res) => {
  if (!isDatabaseConfigured()) {
    return res.status(503).json({
      success: false,
      message: "Database is not configured. Please use the Live Demo or configure DATABASE_URL."
    });
  }

  const { email, password, confirmPassword } = req.body;

  // Validation
  if (!email || !password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "All fields are required"
    });
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Invalid email format"
    });
  }

  // Password length validation
  if (password.length < 4) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 4 characters long"
    });
  }

  // Password match validation
  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: "Passwords do not match"
    });
  }

  try {
    // Check if admin already exists
    const existingAdmin = await getAdminByEmail(email);
    if (existingAdmin) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    // Create new admin
    const newAdmin = await createAdmin(email, password);

    if (newAdmin) {
      // Generate token for auto-login
      const token = generateToken(newAdmin.email);
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await saveToken(newAdmin.id, token, expiresAt);

      return res.status(201).json({
        success: true,
        message: "Account created successfully",
        email: newAdmin.email,
        token
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Failed to create account"
      });
    }
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({
      success: false,
      message: "Server error. Please try again later."
    });
  }
});

// Logout endpoint - delete token from database
app.post("/api/logout", async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1] || req.body.token;

  if (!token) {
    return res.status(400).json({ message: "Token required" });
  }

  const deleted = await deleteToken(token);
  if (deleted) {
    return res.json({ success: true, message: "Logged out successfully" });
  }

  res.status(400).json({ success: false, message: "Token not found" });
});

// View all tokens in database (for debugging/admin purposes)
app.get("/api/tokens", async (req, res) => {
  try {
    const tokens = await getAllTokens();
    res.json({
      success: true,
      count: tokens.length,
      tokens: tokens
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Error fetching tokens" });
  }
});

// ---------------------------
// PASSWORD RESET
// ---------------------------

// Request password reset - sends email with reset link
app.post("/api/forgot-password", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      message: "Email is required"
    });
  }

  try {
    // Check if admin exists
    const admin = await getAdminByEmail(email);

    if (!admin) {
      // Don't reveal if email exists or not for security
      return res.json({
        success: true,
        message: "If an account exists with this email, a password reset link has been sent."
      });
    }

    // Generate reset token
    const resetToken = generatePasswordResetToken();

    // Token expires in 1 hour
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

    // Save token to database
    await savePasswordResetToken(admin.id, resetToken, expiresAt);

    // Derive frontend URL from request headers for deployed environments
    const forwardedHost = req.headers['x-forwarded-host'];
    const forwardedProto = req.headers['x-forwarded-proto'] || 'https';
    const frontendUrl = req.headers.origin || (forwardedHost ? `${forwardedProto}://${forwardedHost}` : undefined);

    // Send email (to the specified email address)
    const emailResult = await sendPasswordResetEmail(
      'asadkhan.ak.786.25@gmail.com', // Always send to this email
      resetToken,
      admin.email,
      frontendUrl
    );

    if (emailResult.success) {
      return res.json({
        success: true,
        message: "Password reset link has been sent to asadkhan.ak.786.25@gmail.com"
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "Failed to send email. Please try again later."
      });
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    return res.status(500).json({
      success: false,
      message: "An error occurred. Please try again later."
    });
  }
});

// Verify reset token validity
app.get("/api/verify-reset-token/:token", async (req, res) => {
  const { token } = req.params;

  try {
    const resetToken = await validatePasswordResetToken(token);

    if (resetToken) {
      return res.json({
        success: true,
        message: "Token is valid"
      });
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired token"
      });
    }
  } catch (error) {
    console.error('Token verification error:', error);
    return res.status(500).json({
      success: false,
      message: "Error verifying token"
    });
  }
});

// Reset password with token
app.post("/api/reset-password/:token", async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 4) {
    return res.status(400).json({
      success: false,
      message: "Password must be at least 4 characters long"
    });
  }

  try {
    // Validate token
    const resetToken = await validatePasswordResetToken(token);

    if (!resetToken) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired token"
      });
    }

    // Update password
    const updated = await updateAdminPassword(resetToken.admin_id, newPassword);

    if (!updated) {
      return res.status(500).json({
        success: false,
        message: "Failed to update password"
      });
    }

    // Mark token as used
    await markPasswordResetTokenAsUsed(token);

    // Get admin email for confirmation
    const admin = await getAdminByEmail(
      (await pool.query('SELECT email FROM admins WHERE id = $1', [resetToken.admin_id])).rows[0]?.email
    );

    // Send success confirmation email
    await sendPasswordResetSuccessEmail(
      'asadkhan.ak.786.25@gmail.com',
      admin?.email || 'Admin'
    );

    return res.json({
      success: true,
      message: "Password has been reset successfully"
    });
  } catch (error) {
    console.error('Password reset error:', error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while resetting password"
    });
  }
});


// ---------------------------
// BOOKS CRUD
// ---------------------------
app.get("/api/books", (req, res) => res.json(Books.getAllBooks()));
app.get("/api/books/:id", (req, res) => {
  const book = Books.getBookById(parseInt(req.params.id));
  if (!book) return res.status(404).json({ message: "Book not found" });
  res.json(book);
});
app.post("/api/books", (req, res) => {
  const book = Books.addBook(req.body);
  if (!book) return res.status(400).json({ message: "All fields are required" });
  res.status(201).json(book);
});
app.put("/api/books/:id", (req, res) => {
  const book = Books.updateBook(parseInt(req.params.id), req.body);
  if (!book) return res.status(404).json({ message: "Book not found or invalid data" });
  res.json(book);
});
app.delete("/api/books/:id", (req, res) => {
  if (!Books.deleteBook(parseInt(req.params.id))) return res.status(404).json({ message: "Book not found" });
  res.json({ message: "Book deleted" });
});

// ---------------------------
// MEMBERS CRUD
// ---------------------------
app.get("/api/members", (req, res) => res.json(Members.getAllMembers()));
app.get("/api/members/:id", (req, res) => {
  const member = Members.getMemberById(parseInt(req.params.id));
  if (!member) return res.status(404).json({ message: "Member not found" });
  res.json(member);
});
app.post("/api/members", (req, res) => {
  const member = Members.addMember(req.body);
  if (!member) return res.status(400).json({ message: "Invalid name or email" });
  res.status(201).json(member);
});
app.put("/api/members/:id", (req, res) => {
  const member = Members.updateMember(parseInt(req.params.id), req.body);
  if (!member) return res.status(404).json({ message: "Member not found or invalid data" });
  res.json(member);
});
app.delete("/api/members/:id", (req, res) => {
  if (!Members.deleteMember(parseInt(req.params.id))) return res.status(404).json({ message: "Member not found" });
  res.json({ message: "Member deleted" });
});

// ---------------------------
// BORROW / RETURN
// ---------------------------
app.post("/api/borrow", (req, res) => {
  const { memberId, bookId } = req.body;
  if (!memberId || !bookId) return res.status(400).json({ message: "memberId and bookId required" });
  if (Borrow.borrowBook(memberId, bookId)) return res.json({ message: "Book borrowed" });
  res.status(400).json({ message: "Cannot borrow book (check member, book, copies or already borrowed)" });
});

app.post("/api/return", (req, res) => {
  const { memberId, bookId } = req.body;
  if (!memberId || !bookId) return res.status(400).json({ message: "memberId and bookId required" });
  if (Borrow.returnBook(memberId, bookId)) return res.json({ message: "Book returned" });
  res.status(400).json({ message: "Cannot return book (check member, book or if borrowed)" });
});

// ---------------------------
// Start server (local development only; Vercel invokes default export)
// ---------------------------
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

export default app;
