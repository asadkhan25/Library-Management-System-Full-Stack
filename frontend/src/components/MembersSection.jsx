import { useState } from 'react';
import { API_URL } from '../config';

function MembersSection({ members, setMembers, fetchMembers, loading, isDemo }) {
    const [formData, setFormData] = useState({
        name: '',
        email: ''
    });
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    };

    const saveDemoMembers = (updatedMembers) => {
        setMembers(updatedMembers);
        sessionStorage.setItem('demo_members', JSON.stringify(updatedMembers));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (isDemo) {
                const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
                if (!formData.name.trim() || !isValidEmail) {
                    showMessage('Please enter a valid name and email', 'error');
                    return;
                }
                if (editingId) {
                    const updated = members.map((m) =>
                        m.id === editingId ? { ...m, name: formData.name, email: formData.email } : m
                    );
                    saveDemoMembers(updated);
                    showMessage('Member updated successfully!', 'success');
                    setEditingId(null);
                } else {
                    const nextId = members.length > 0 ? Math.max(...members.map((m) => m.id)) + 1 : 1;
                    const updated = [
                        ...members,
                        { id: nextId, name: formData.name, email: formData.email, borrowedBooks: [] }
                    ];
                    saveDemoMembers(updated);
                    showMessage('Member added successfully!', 'success');
                }
                setFormData({ name: '', email: '' });
                return;
            }

            if (editingId) {
                // Update member
                const response = await fetch(`${API_URL}/members/${editingId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    showMessage('Member updated successfully!', 'success');
                    setEditingId(null);
                } else {
                    showMessage('Failed to update member', 'error');
                }
            } else {
                // Add new member
                const response = await fetch(`${API_URL}/members`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    showMessage('Member added successfully!', 'success');
                } else {
                    showMessage('Failed to add member', 'error');
                }
            }

            setFormData({ name: '', email: '' });
            fetchMembers();
        } catch (error) {
            showMessage('Error: ' + error.message, 'error');
        }
    };

    const handleEdit = (member) => {
        setFormData({
            name: member.name,
            email: member.email
        });
        setEditingId(member.id);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this member?')) return;

        if (isDemo) {
            saveDemoMembers(members.filter((m) => m.id !== id));
            showMessage('Member deleted successfully!', 'success');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/members/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                showMessage('Member deleted successfully!', 'success');
                fetchMembers();
            } else {
                showMessage('Failed to delete member', 'error');
            }
        } catch (error) {
            showMessage('Error: ' + error.message, 'error');
        }
    };

    const handleCancel = () => {
        setFormData({ name: '', email: '' });
        setEditingId(null);
    };

    return (
        <div>
            {message.text && (
                <div className={`alert alert-${message.type}`}>
                    {message.text}
                </div>
            )}

            <div className="card">
                <h2>{editingId ? '✏️ Edit Member' : '➕ Add New Member'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Member Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-input"
                                placeholder="Enter member name"
                                value={formData.name}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                placeholder="member@example.com"
                                value={formData.email}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary">
                            {editingId ? '💾 Update Member' : '➕ Add Member'}
                        </button>
                        {editingId && (
                            <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                                ❌ Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="card">
                <h2>👥 Members List</h2>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                        <div className="loading"></div>
                    </div>
                ) : members.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No members registered. Add your first member above!
                    </p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Borrowed Books</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {members.map((member) => (
                                <tr key={member.id}>
                                    <td data-label="ID">{member.id}</td>
                                    <td data-label="Name">{member.name}</td>
                                    <td data-label="Email">{member.email}</td>
                                    <td data-label="Borrowed Books">
                                        <span className={`badge ${member.borrowedBooks.length > 0 ? 'badge-info' : 'badge-success'}`}>
                                            {member.borrowedBooks.length} book(s)
                                        </span>
                                    </td>
                                    <td data-label="Actions">
                                        <div className="table-actions">
                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={() => handleEdit(member)}
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDelete(member.id)}
                                            >
                                                🗑️ Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default MembersSection;
