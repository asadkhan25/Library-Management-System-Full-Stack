// borrow.js
import { getAllBooks, getBookById } from "./books.js";
import { getAllMembers, getMemberById } from "./members.js";

export function borrowBook(memberId, bookId) {
  const member = getMemberById(memberId);
  const book = getBookById(bookId);
  if (!member || !book) return false;
  if (book.copies <= 0) return false;

  const alreadyBorrowed = member.borrowedBooks.some(b => b.bookId === bookId && !b.returnDate);
  if (alreadyBorrowed) return false;

  const issueDate = new Date().toISOString().slice(0, 16).replace("T", " ");
  member.borrowedBooks.push({ bookId, issueDate, returnDate: null });
  book.copies--;
  return true;
}

export function returnBook(memberId, bookId) {
  const member = getMemberById(memberId);
  const book = getBookById(bookId);
  if (!member || !book) return false;

  const borrowedRecord = member.borrowedBooks.find(b => b.bookId === bookId && !b.returnDate);
  if (!borrowedRecord) return false;

  borrowedRecord.returnDate = new Date().toISOString().slice(0, 16).replace("T", " ");
  book.copies++;
  return true;
}
