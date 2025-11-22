// books.js
let books = [
  { id: 1, title: "Computer", author: "Muhammad Asad", year: 2023, copies: 3 },
  { id: 2, title: "Science", author: "Ali Khan", year: 2024, copies: 2 },
  { id: 3, title: "Physics", author: "Sara Ahmed", year: 2025, copies: 5 }
];

let nextBookId = 4;

export function getAllBooks() {
  return books;
}

export function getBookById(id) {
  return books.find(b => b.id === id);
}

export function addBook(data) {
  const { title, author, year, copies } = data;
  if (!title || !author || !year || !copies) return null;
  const newBook = { id: nextBookId++, title, author, year, copies };
  books.push(newBook);
  return newBook;
}

export function updateBook(id, data) {
  const book = getBookById(id);
  if (!book) return null;
  const { title, author, year, copies } = data;
  if (!title || !author || !year || !copies) return null;
  book.title = title;
  book.author = author;
  book.year = year;
  book.copies = copies;
  return book;
}

export function deleteBook(id) {
  const index = books.findIndex(b => b.id === id);
  if (index === -1) return false;
  books.splice(index, 1);
  return true;
}
