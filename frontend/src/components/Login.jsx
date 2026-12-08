import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../config';
import './Login.css';

function Login({ onLogin }) {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [demoLoading, setDemoLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok && data.success) {
                localStorage.setItem('admin', data.email);
                localStorage.setItem('authToken', data.token);
                localStorage.removeItem('isDemo');
                onLogin(data.email, false);
            } else {
                setError(data.message || 'Invalid credentials');
            }
        } catch (error) {
            setError('Connection error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = async () => {
        setError('');
        setDemoLoading(true);

        try {
            const response = await fetch(`${API_URL}/demo-login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();

            if (response.ok && data.success) {
                localStorage.setItem('admin', data.email || 'Demo Admin');
                localStorage.setItem('authToken', data.token);
                localStorage.setItem('isDemo', 'true');
                onLogin(data.email || 'Demo Admin', true);
            } else {
                setError(data.message || 'Unable to launch demo right now.');
            }
        } catch (error) {
            setError('Connection error. Please try again.');
        } finally {
            setDemoLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-background"></div>
            <div className="login-card">
                <div className="login-header">
                    <h1>📚 Library Management</h1>
                    <p>Admin Login</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {error && (
                        <div className="login-error">
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="Enter Admin Email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                        />
                        <div className="forgot-password-link">
                            <Link to="/forgot-password">Forgot Password?</Link>
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary login-btn" disabled={loading || demoLoading}>
                        {loading ? (
                            <>
                                <span className="loading"></span> Logging in...
                            </>
                        ) : (
                            '🔐 Login'
                        )}
                    </button>
                </form>

                <div className="demo-divider">
                    <span>OR</span>
                </div>

                <div className="demo-section">
                    <button
                        type="button"
                        className="btn demo-btn"
                        onClick={handleDemoLogin}
                        disabled={loading || demoLoading}
                    >
                        {demoLoading ? (
                            <>
                                <span className="loading"></span> Launching Demo...
                            </>
                        ) : (
                            '🚀 Try Live Demo'
                        )}
                    </button>
                    <p className="demo-hint">
                        Explore the full dashboard instantly — no credentials required
                    </p>
                </div>

                <div className="login-footer">
                    <p style={{ marginBottom: '10px' }}>Don't have an account?</p>
                    <Link to="/signup" className="signup-link">
                        ✨ Create New Account
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Login;
