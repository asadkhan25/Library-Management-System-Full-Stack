import { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './index.css';
import { API_URL } from './config';
import Login from './components/Login';
import Signup from './components/Signup';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import BooksSection from './components/BooksSection';
import MembersSection from './components/MembersSection';
import BorrowSection from './components/BorrowSection';

const DEMO_BOOKS_KEY = 'demo_books';
const DEMO_MEMBERS_KEY = 'demo_members';

function App() {
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [activeTab, setActiveTab] = useState('books');
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  // Check if user is already logged in or opened via ?demo=true
  useEffect(() => {
    const savedAdmin = localStorage.getItem('admin');
    const savedDemo = localStorage.getItem('isDemo') === 'true';

    if (savedAdmin) {
      setAdminUsername(savedAdmin);
      setIsDemo(savedDemo);
      setIsAuthenticated(true);
      return;
    }

    const params = new URLSearchParams(location.search);
    if (params.get('demo') === 'true') {
      fetch(`${API_URL}/demo-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            localStorage.setItem('admin', data.email || 'Demo Admin');
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('isDemo', 'true');
            setAdminUsername(data.email || 'Demo Admin');
            setIsDemo(true);
            setIsAuthenticated(true);
          }
        })
        .catch((err) => console.error('Auto demo login failed:', err));
    }
  }, [location.search]);

  // Fetch Books
  const fetchBooks = async (forceRefresh = false) => {
    try {
      setLoading(true);
      if (isDemo && !forceRefresh) {
        const cached = sessionStorage.getItem(DEMO_BOOKS_KEY);
        if (cached) {
          setBooks(JSON.parse(cached));
          return;
        }
      }
      const response = await fetch(`${API_URL}/books`);
      const data = await response.json();
      setBooks(data);
      if (isDemo) {
        sessionStorage.setItem(DEMO_BOOKS_KEY, JSON.stringify(data));
      }
    } catch (error) {
      console.error('Error fetching books:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Members
  const fetchMembers = async (forceRefresh = false) => {
    try {
      setLoading(true);
      if (isDemo && !forceRefresh) {
        const cached = sessionStorage.getItem(DEMO_MEMBERS_KEY);
        if (cached) {
          setMembers(JSON.parse(cached));
          return;
        }
      }
      const response = await fetch(`${API_URL}/members`);
      const data = await response.json();
      setMembers(data);
      if (isDemo) {
        sessionStorage.setItem(DEMO_MEMBERS_KEY, JSON.stringify(data));
      }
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
  }, [isAuthenticated, isDemo]);

  const handleLogin = (username, demoMode = false) => {
    setAdminUsername(username);
    setIsDemo(demoMode);
    setIsAuthenticated(true);
  };

  const handleResetDemo = async () => {
    sessionStorage.removeItem(DEMO_BOOKS_KEY);
    sessionStorage.removeItem(DEMO_MEMBERS_KEY);
    await Promise.all([fetchBooks(true), fetchMembers(true)]);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin');
    localStorage.removeItem('authToken');
    localStorage.removeItem('isDemo');
    sessionStorage.removeItem(DEMO_BOOKS_KEY);
    sessionStorage.removeItem(DEMO_MEMBERS_KEY);
    setIsAuthenticated(false);
    setIsDemo(false);
    setAdminUsername('');
    setActiveTab('books');
  };

  // Dashboard component
  const Dashboard = () => (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div>
            <h1>📚 Library Management System</h1>
            <p>Manage your books, members, and borrowing operations with style</p>
          </div>
          <div className="admin-info">
            <span className="admin-badge">
              {isDemo ? '🧪 Demo Mode' : `👤 ${adminUsername || 'Admin'}`}
            </span>
            {isDemo && (
              <button className="btn btn-secondary btn-sm" onClick={handleResetDemo}>
                🔄 Reset Demo
              </button>
            )}
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
              {isDemo ? '🚪 Exit Demo' : '🚪 Logout'}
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
            isDemo={isDemo}
          />
        )}
        {activeTab === 'members' && (
          <MembersSection
            members={members}
            setMembers={setMembers}
            fetchMembers={fetchMembers}
            loading={loading}
            isDemo={isDemo}
          />
        )}
        {activeTab === 'borrow' && (
          <BorrowSection
            books={books}
            setBooks={setBooks}
            members={members}
            setMembers={setMembers}
            fetchBooks={fetchBooks}
            fetchMembers={fetchMembers}
            isDemo={isDemo}
          />
        )}
      </main>
    </div>
  );

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/"
        element={
          isAuthenticated ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />
        }
      />
      <Route
        path="/signup"
        element={
          isAuthenticated ? <Navigate to="/dashboard" /> : <Signup onLogin={handleLogin} />
        }
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />

      {/* Protected route */}
      <Route
        path="/dashboard"
        element={
          isAuthenticated ? <Dashboard /> : <Navigate to="/" />
        }
      />

      {/* Catch all - redirect to home */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
