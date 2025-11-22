Library Management System (Node.js)

This is a simple Library Management System using Node.js + Express.
It has 3 modules:

Books API

Members API

Borrow / Return API

************** All APIs run on one server (port 3000) **************

How to Run
npm install
node server.js


Server URL:

************** http://localhost:3000 **************

API Endpoints
Books API
Get all books

************** GET /api/books **************

Add book

************** POST /api/books **************

{
  "title": "Book A",
  "author": "Writer",
  "copies": 5
}

Update book

************** PUT /api/books/:id **************

Delete book

************** DELETE /api/books/:id **************

Members API
Get all members

************** GET /api/members **************

Add member

************** POST /api/members **************

{
  "name": "Asad"
}

Update member

************** PUT /api/members/:id **************

Delete member

************** DELETE /api/members/:id **************
Borrow API
Borrow a book

************** POST /api/borrow **************

{
  "memberId": 1,
  "bookId": 2
}

Return a book

************** POST /api/return **************

{
  "memberId": 1,
  "bookId": 2
}