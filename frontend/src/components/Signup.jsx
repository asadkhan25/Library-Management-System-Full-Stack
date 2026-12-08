import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../config';
import './ForgotPassword.css'; // Reusing same styles

function Signup({ onLogin }) {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Auto-login after successful signup
                localStorage.setItem('admin', data.email);
                localStorage.setItem('authToken', data.token);
                onLogin(data.email);
                navigate('/dashboard');
            } else {
                setError(data.message || 'Signup failed');
            }
        } catch (error) {
            setError('Connection error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="forgot-password-container">
            <div className="forgot-password-background"></div>
            <div className="forgot-password-card">
                <div className="forgot-password-header">
                    <h1>📝 Create Account</h1>
                    <p>Admin Registration</p>
                </div>

                <form onSubmit={handleSubmit} className="forgot-password-form">
                    {error && (
                        <div className="forgot-password-error">
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            className="form-input"
                            placeholder="Enter your email"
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
                            placeholder="Create a password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required
                            minLength={4}
                        />
                        <p className="input-hint">
                            Minimum 4 characters
                        </p>
                    </div>

                    <div className="form-group">
                        <label>Confirm Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Confirm your password"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            required
                            minLength={4}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary forgot-password-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="loading"></span> Creating Account...
                            </>
                        ) : (
                            '✨ Create Account'
                        )}
                    </button>

                    <div className="forgot-password-footer">
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '10px' }}>
                            Already have an account?
                        </p>
                        <Link to="/" className="back-to-login">
                            ← Back to Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Signup;
