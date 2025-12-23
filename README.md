# 📚 **Library Management System**

> **A modern, full-stack web application for managing library operations with a stunning neon-themed interface**

---

## 🌟 **Overview**

The **Library Management System** is a comprehensive web application designed to streamline library operations. Built with a modern tech stack, it features an intuitive admin interface with neon aesthetics, complete CRUD operations for books and members, and efficient borrow/return tracking.

---

## ✨ **Key Features**

### 🔐 **Authentication & Authorization**
- **Secure Admin Login** - Two-tier admin authentication system
- **Session Management** - Persistent login with localStorage
- **Protected Routes** - Access control for administrative functions
- **Multi-Admin Support** - Support for multiple administrators (Admin1, Admin2)

### 📖 **Books Management**
- **Complete CRUD Operations** - Create, Read, Update, and Delete books
- **Rich Book Information** - Track title, author, publication year, and available copies
- **Real-time Availability** - Dynamic copy count management
- **Search & Filter** - Easy book discovery and management
- **Pre-loaded Library** - 22 classic and modern books included

### 👥 **Members Management**
- **Member Registration** - Add new library members with validation
- **Profile Management** - Update member information
- **Email Validation** - Ensures valid email addresses
- **Borrowing History** - Complete tracking of borrowed and returned books
- **20 Dummy Members** - Pre-populated with realistic data for testing

### 🔄 **Borrow & Return System**
- **Smart Borrowing** - Prevents duplicate borrowing and validates availability
- **Automatic Timestamps** - Issue and return dates tracked automatically
- **Copy Management** - Automatic increment/decrement of available copies
- **Borrowing History** - Detailed records with issue and return dates
- **Real-time Updates** - Instant reflection of borrowing status

### 🎨 **Modern UI/UX**
- **Neon Theme** - Eye-catching cyan, blue, and violet gradient design
- **Glassmorphism Effects** - Modern frosted glass card designs
- **Smooth Animations** - Hover effects and transitions
- **Responsive Design** - Works seamlessly on all devices
- **Dark Mode Aesthetic** - Premium dark theme with vibrant accents
- **Interactive Components** - Dynamic forms and modals

---

## 🛠️ **Technology Stack**

### **Frontend**
| Technology | Purpose |
|-----------|---------|
| **React 19.2.0** | UI component library |
| **Vite 7.2.4** | Fast build tool and dev server |
| **CSS3** | Custom styling with gradients and animations |
| **JavaScript ES6+** | Modern JavaScript features |

### **Backend**
| Technology | Purpose |
|-----------|---------|
| **Node.js** | Runtime environment |
| **Express 5.1.0** | Web application framework |
| **ES6 Modules** | Modern module system |
| **CORS** | Cross-origin resource sharing |

### **Development Tools**
- **ESLint** - Code quality and consistency
- **Nodemon** - Auto-restart during development
- **Git** - Version control

---

## 📁 **Project Structure**

```
Library_Management_System/
├── 📂 backend/
│   ├── server.js          # Express server & API routes
│   ├── auth.js            # Admin authentication logic
│   ├── books.js           # Books data & CRUD operations
│   ├── members.js         # Members data & CRUD operations
│   ├── borrow.js          # Borrow/return logic
│   ├── package.json       # Backend dependencies
│   └── .env               # Environment variables
│
├── 📂 frontend/
│   ├── 📂 src/
│   │   ├── 📂 components/
│   │   │   ├── Login.jsx          # Login component
│   │   │   ├── BooksSection.jsx   # Books management UI
│   │   │   ├── MembersSection.jsx # Members management UI
│   │   │   └── BorrowSection.jsx  # Borrow/return UI
│   │   ├── App.jsx        # Main application component
│   │   ├── index.css      # Global styles & theme
│   │   └── main.jsx       # React entry point
│   ├── package.json       # Frontend dependencies
│   └── vite.config.js     # Vite configuration
│
└── README.md              # Project documentation
```

---

## 🚀 **Getting Started**

### **Prerequisites**
- **Node.js** (v14 or higher)
- **npm** or **yarn**
- Modern web browser

### **Installation**

#### **1. Clone the Repository**
```bash
git clone <repository-url>
cd Library_Management_System
```

#### **2. Backend Setup**
```bash
cd backend
npm install
npm start
```
The backend server will run on **http://localhost:3000**

#### **3. Frontend Setup**
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on **http://localhost:5173**

---

## 🔑 **Admin Credentials**

| Username | Password |
|----------|----------|
| **Admin1** | admin |
| **Admin2** | admin |

---

## 📡 **API Endpoints**

### **Authentication**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/login` | Admin login authentication |

### **Books**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/books` | Get all books |
| `GET` | `/api/books/:id` | Get book by ID |
| `POST` | `/api/books` | Add new book |
| `PUT` | `/api/books/:id` | Update book |
| `DELETE` | `/api/books/:id` | Delete book |

### **Members**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/members` | Get all members |
| `GET` | `/api/members/:id` | Get member by ID |
| `POST` | `/api/members` | Add new member |
| `PUT` | `/api/members/:id` | Update member |
| `DELETE` | `/api/members/:id` | Delete member |

### **Borrow/Return**
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/borrow` | Borrow a book |
| `POST` | `/api/return` | Return a book |

---

## 💡 **Features in Detail**

### **📚 Books Section**
- View all books in a beautiful card layout
- Add new books with title, author, year, and copies
- Edit existing book information
- Delete books from the library
- Real-time copy availability tracking

### **👥 Members Section**
- Display all library members
- Add new members with name and email
- Update member information
- View complete borrowing history for each member
- Delete members from the system

### **🔄 Borrow/Return Section**
- Select member and book from dropdown menus
- Borrow books with automatic validation
- Return books with timestamp tracking
- View current borrowed books for each member
- Automatic copy management

---

## 🎨 **Design Highlights**

### **Color Palette**
- **Primary Gradient**: Cyan → Blue → Violet
- **Background**: Deep dark (#0a0a0f)
- **Cards**: Glassmorphism with rgba backgrounds
- **Accents**: Neon cyan (#00ffff), Electric blue (#0066ff), Vibrant violet (#8b00ff)

### **UI Components**
- **Gradient Headers** - Eye-catching title sections
- **Glass Cards** - Modern frosted glass effect
- **Neon Buttons** - Interactive hover states
- **Smooth Transitions** - 0.3s ease-in-out animations
- **Box Shadows** - Depth and elevation effects

---

## 📊 **Sample Data**

### **Books Included**
22 pre-loaded books including:
- Classic literature (The Great Gatsby, 1984, Pride and Prejudice)
- Fantasy (Harry Potter, The Hobbit, Lord of the Rings)
- Modern fiction (The Hunger Games, Gone Girl, The Fault in Our Stars)

### **Members Included**
20 dummy members with:
- Realistic names and email addresses
- Active borrowing records
- Complete borrowing history with timestamps

---

## 🔒 **Security Features**

- **Authentication Required** - All operations require admin login
- **Email Validation** - Regex-based email verification
- **Input Sanitization** - Server-side validation for all inputs
- **CORS Configuration** - Controlled cross-origin access
- **Session Persistence** - Secure localStorage implementation

---

## 🌐 **Browser Compatibility**

- ✅ Chrome (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Opera

---

## 📝 **Future Enhancements**

- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Advanced search and filtering
- [ ] Book categories and genres
- [ ] Fine calculation for late returns
- [ ] Email notifications
- [ ] Member dashboard
- [ ] Book reservation system
- [ ] Reports and analytics
- [ ] Export data to CSV/PDF

---

## 🤝 **Contributing**

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 **License**

This project is open source and available under the [MIT License](LICENSE).

---

## 👨‍💻 **Author**

**Asad Khan**

---

## 🙏 **Acknowledgments**

- React team for the amazing framework
- Express.js community
- Vite for the blazing fast build tool
- All contributors and testers

---

<div align="center">

### ⭐ **If you find this project useful, please give it a star!** ⭐

**Made with ❤️ and ☕**

</div>
