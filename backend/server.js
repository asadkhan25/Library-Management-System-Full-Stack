// server.js
import express from "express";
import * as Books from "./books.js";
import * as Members from "./members.js";
import * as Borrow from "./borrow.js";
import { validateAdmin } from "./auth.js";

const app = express();


// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// ---------------------------
// AUTHENTICATION
// ---------------------------
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }

  const admin = validateAdmin(username, password);
  if (admin) {
    return res.json({ success: true, username: admin.username });
  }

  res.status(401).json({ success: false, message: "Invalid credentials" });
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
// Start server
// ---------------------------
app.listen(3000, () => console.log("Server running on http://localhost:3000"));
