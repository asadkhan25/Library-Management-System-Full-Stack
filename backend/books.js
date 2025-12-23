// books.js
let books = [
  { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", year: 1925, copies: 2 }, // 1 borrowed
  { id: 2, title: "To Kill a Mockingbird", author: "Harper Lee", year: 1960, copies: 2 },
  { id: 3, title: "1984", author: "George Orwell", year: 1949, copies: 3 }, // 1 borrowed
  { id: 4, title: "Pride and Prejudice", author: "Jane Austen", year: 1813, copies: 2 },
  { id: 5, title: "The Catcher in the Rye", author: "J.D. Salinger", year: 1951, copies: 2 }, // 1 borrowed
  { id: 6, title: "Harry Potter and the Sorcerer's Stone", author: "J.K. Rowling", year: 1997, copies: 4 }, // 1 borrowed
  { id: 7, title: "The Hobbit", author: "J.R.R. Tolkien", year: 1937, copies: 4 },
  { id: 8, title: "Fahrenheit 451", author: "Ray Bradbury", year: 1953, copies: 1 }, // 1 borrowed
  { id: 9, title: "Brave New World", author: "Aldous Huxley", year: 1932, copies: 3 },
  { id: 10, title: "The Lord of the Rings", author: "J.R.R. Tolkien", year: 1954, copies: 3 },
  { id: 11, title: "Animal Farm", author: "George Orwell", year: 1945, copies: 3 }, // 1 borrowed
  { id: 12, title: "The Chronicles of Narnia", author: "C.S. Lewis", year: 1950, copies: 3 },
  { id: 13, title: "Jane Eyre", author: "Charlotte Brontë", year: 1847, copies: 2 },
  { id: 14, title: "Wuthering Heights", author: "Emily Brontë", year: 1847, copies: 2 },
  { id: 15, title: "The Alchemist", author: "Paulo Coelho", year: 1988, copies: 4 }, // 1 borrowed
  { id: 16, title: "The Da Vinci Code", author: "Dan Brown", year: 2003, copies: 3 }, // 1 borrowed
  { id: 17, title: "The Hunger Games", author: "Suzanne Collins", year: 2008, copies: 2 }, // 1 borrowed
  { id: 18, title: "The Fault in Our Stars", author: "John Green", year: 2012, copies: 2 }, // 1 borrowed
  { id: 19, title: "Gone Girl", author: "Gillian Flynn", year: 2012, copies: 2 },
  { id: 20, title: "The Girl on the Train", author: "Paula Hawkins", year: 2015, copies: 2 }, // 1 borrowed
  { id: 21, title: "The Kite Runner", author: "Khaled Hosseini", year: 2003, copies: 2 },
  { id: 22, title: "Life of Pi", author: "Yann Martel", year: 2001, copies: 2 }
];



let nextBookId = 23;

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
