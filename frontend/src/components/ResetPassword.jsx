import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../config';
import './ForgotPassword.css';

function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        newPassword: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [validating, setValidating] = useState(true);
    const [tokenValid, setTokenValid] = useState(false);
    const [success, setSuccess] = useState(false);

    // Verify token on component mount
    useEffect(() => {
        verifyToken();
    }, [token]);

    const verifyToken = async () => {
        try {
            const response = await fetch(`${API_URL}/verify-reset-token/${token}`);
            const data = await response.json();

            if (response.ok && data.success) {
                setTokenValid(true);
            } else {
                setError('Invalid or expired reset link');
                setTokenValid(false);
            }
        } catch (error) {
            setError('Failed to verify reset link');
            setTokenValid(false);
        } finally {
            setValidating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate passwords match
        if (formData.newPassword !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        // Validate password length
        if (formData.newPassword.length < 4) {
            setError('Password must be at least 4 characters long');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/reset-password/${token}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newPassword: formData.newPassword })
            });

            const data = await response.json();

            if (response.ok && data.success) {
                setSuccess(true);
                // Redirect to login after 3 seconds
                setTimeout(() => {
                    navigate('/');
                }, 3000);
            } else {
                setError(data.message || 'Failed to reset password');
            }
        } catch (error) {
            setError('Connection error. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (validating) {
        return (
            <div className="forgot-password-container">
                <div className="forgot-password-background"></div>
                <div className="forgot-password-card">
                    <div className="forgot-password-header">
                        <h1>🔐 Reset Password</h1>
                        <p>Verifying Reset Link...</p>
                    </div>
                    <div className="loading-spinner">
                        <span className="loading"></span>
                    </div>
                </div>
            </div>
        );
    }

    if (!tokenValid) {
        return (
            <div className="forgot-password-container">
                <div className="forgot-password-background"></div>
                <div className="forgot-password-card">
                    <div className="forgot-password-header">
                        <h1>❌ Invalid Link</h1>
                        <p>Reset Link Expired or Invalid</p>
                    </div>
                    <div className="error-message">
                        <p className="error-text">{error}</p>
                        <p className="error-info">
                            The password reset link may have expired or already been used.
                            Please request a new password reset link.
                        </p>
                        <Link to="/forgot-password" className="btn btn-primary">
                            Request New Link
                        </Link>
                        <Link to="/" className="back-to-login" style={{ marginTop: '15px', display: 'block' }}>
                            ← Back to Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (success) {
        return (
            <div className="forgot-password-container">
                <div className="forgot-password-background"></div>
                <div className="forgot-password-card">
                    <div className="success-message">
                        <div className="success-icon">✅</div>
                        <h2>Password Reset Successful!</h2>
                        <p className="success-text">
                            Your password has been successfully reset.
                        </p>
                        <div className="success-info">
                            <p>🔒 Your account is now secure with the new password</p>
                            <p>📧 A confirmation email has been sent</p>
                            <p className="info-note">
                                Redirecting to login page in 3 seconds...
                            </p>
                        </div>
                        <Link to="/" className="btn btn-primary">
                            Go to Login Now
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="forgot-password-container">
            <div className="forgot-password-background"></div>
            <div className="forgot-password-card">
                <div className="forgot-password-header">
                    <h1>🔐 Reset Password</h1>
                    <p>Enter Your New Password</p>
                </div>

                <form onSubmit={handleSubmit} className="forgot-password-form">
                    {error && (
                        <div className="forgot-password-error">
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label>New Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Enter new password"
                            value={formData.newPassword}
                            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                            required
                            autoFocus
                            minLength={4}
                        />
                    </div>

                    <div className="form-group">
                        <label>Confirm Password</label>
                        <input
                            type="password"
                            className="form-input"
                            placeholder="Confirm new password"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            required
                            minLength={4}
                        />
                        <p className="input-hint">
                            Password must be at least 4 characters long
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary forgot-password-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="loading"></span> Resetting...
                            </>
                        ) : (
                            '🔒 Reset Password'
                        )}
                    </button>

                    <div className="forgot-password-footer">
                        <Link to="/" className="back-to-login">
                            ← Back to Login
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ResetPassword;
