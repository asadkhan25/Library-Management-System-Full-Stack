import { useState, useEffect } from 'react';
import './index.css';
import Login from './components/Login';
import BooksSection from './components/BooksSection';
import MembersSection from './components/MembersSection';
import BorrowSection from './components/BorrowSection';

const API_URL = 'http://localhost:3000/api';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [activeTab, setActiveTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Check if user is already logged in
  useEffect(() => {
    const savedAdmin = localStorage.getItem('admin');
    if (savedAdmin) {
      setAdminUsername(savedAdmin);
      setIsAuthenticated(true);
    }
  }, []);

  // Fetch Books
  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/books`);
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Members
  const fetchMembers = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/members`);
      const data = await response.json();
      setMembers(data);
    } catch (error) {
      console.error('Error fetching members:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchBooks();
      fetchMembers();
    }
  }, [isAuthenticated]);

  const handleLogin = (username) => {
    setAdminUsername(username);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin');
    setIsAuthenticated(false);
    setAdminUsername('');
    setActiveTab('books');
  };

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div>
            <h1>📚 Library Management System</h1>
            <p>Manage your books, members, and borrowing operations with style</p>
          </div>
          <div className="admin-info">
            <span className="admin-badge">👤 {adminUsername}</span>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
              🚪 Logout
            </button>
          </div>
        </div>
      </header>

      <nav className="nav-tabs">
        <button
          className={`nav-tab ${activeTab === 'books' ? 'active' : ''}`}
          onClick={() => setActiveTab('books')}
        >
          📖 Books
        </button>
        <button
          className={`nav-tab ${activeTab === 'members' ? 'active' : ''}`}
          onClick={() => setActiveTab('members')}
        >
          👥 Members
        </button>
        <button
          className={`nav-tab ${activeTab === 'borrow' ? 'active' : ''}`}
          onClick={() => setActiveTab('borrow')}
        >
          🔄 Borrow/Return
        </button>
      </nav>

      <main>
        {activeTab === 'books' && (
          <BooksSection
            books={books}
            setBooks={setBooks}
            fetchBooks={fetchBooks}
            loading={loading}
          />
        )}
        {activeTab === 'members' && (
          <MembersSection
            members={members}
            setMembers={setMembers}
            fetchMembers={fetchMembers}
            loading={loading}
          />
        )}
        {activeTab === 'borrow' && (
          <BorrowSection
            books={books}
            members={members}
            fetchBooks={fetchBooks}
            fetchMembers={fetchMembers}
          />
        )}
      </main>
    </div>
  );
}

export default App;
