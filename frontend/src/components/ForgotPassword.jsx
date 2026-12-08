import { useState } from 'react';
import { Link } from 'react-router-dom';
import { API_URL } from '../config';
import './ForgotPassword.css';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        setSuccess(false);

        try {
            const response = await fetch(`${API_URL}/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setSuccess(true);
                setMessage(data.message);
                setEmail('');
            } else {
                setError(data.message || 'Failed to send reset email');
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
                    <h1>🔐 Forgot Password</h1>
                    <p>Reset Your Admin Password</p>
                </div>

                {!success ? (
                    <form onSubmit={handleSubmit} className="forgot-password-form">
                        {error && (
                            <div className="forgot-password-error">
                                ⚠️ {error}
                            </div>
                        )}

                        <div className="form-group">
                            <label>Admin Email</label>
                            <input
                                type="email"
                                className="form-input"
                                placeholder="Enter your admin email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                autoFocus
                            />
                            <p className="input-hint">
                                Enter the email associated with your admin account
                            </p>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary forgot-password-btn"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span className="loading"></span> Sending...
                                </>
                            ) : (
                                '📧 Send Reset Link'
                            )}
                        </button>

                        <div className="forgot-password-footer">
                            <Link to="/" className="back-to-login">
                                ← Back to Login
                            </Link>
                        </div>
                    </form>
                ) : (
                    <div className="success-message">
                        <div className="success-icon">✅</div>
                        <h2>Email Sent Successfully!</h2>
                        <p className="success-text">{message}</p>
                        <div className="success-info">
                            <p>📧 Check your inbox at:</p>
                            <p className="email-highlight">asadkhan.ak.786.25@gmail.com</p>
                            <p className="info-note">
                                ⏰ The reset link will expire in 1 hour<br />
                                🔒 The link can only be used once
                            </p>
                        </div>
                        <Link to="/" className="btn btn-secondary">
                            ← Back to Login
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ForgotPassword;
