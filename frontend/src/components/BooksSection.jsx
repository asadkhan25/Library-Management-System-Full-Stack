import { useState } from 'react';
import { API_URL } from '../config';

function BooksSection({ books, setBooks, fetchBooks, loading, isDemo }) {
    const [formData, setFormData] = useState({
        title: '',
        author: '',
        year: '',
        copies: ''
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

    const saveDemoBooks = (updatedBooks) => {
        setBooks(updatedBooks);
        sessionStorage.setItem('demo_books', JSON.stringify(updatedBooks));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const bookData = {
                ...formData,
                year: parseInt(formData.year),
                copies: parseInt(formData.copies)
            };

            if (isDemo) {
                if (editingId) {
                    const updated = books.map((b) =>
                        b.id === editingId ? { ...b, ...bookData } : b
                    );
                    saveDemoBooks(updated);
                    showMessage('Book updated successfully!', 'success');
                    setEditingId(null);
                } else {
                    const nextId = books.length > 0 ? Math.max(...books.map((b) => b.id)) + 1 : 1;
                    const updated = [...books, { id: nextId, ...bookData }];
                    saveDemoBooks(updated);
                    showMessage('Book added successfully!', 'success');
                }
                setFormData({ title: '', author: '', year: '', copies: '' });
                return;
            }

            if (editingId) {
                // Update book
                const response = await fetch(`${API_URL}/books/${editingId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bookData)
                });

                if (response.ok) {
                    showMessage('Book updated successfully!', 'success');
                    setEditingId(null);
                } else {
                    showMessage('Failed to update book', 'error');
                }
            } else {
                // Add new book
                const response = await fetch(`${API_URL}/books`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bookData)
                });

                if (response.ok) {
                    showMessage('Book added successfully!', 'success');
                } else {
                    showMessage('Failed to add book', 'error');
                }
            }

            setFormData({ title: '', author: '', year: '', copies: '' });
            fetchBooks();
        } catch (error) {
            showMessage('Error: ' + error.message, 'error');
        }
    };

    const handleEdit = (book) => {
        setFormData({
            title: book.title,
            author: book.author,
            year: book.year.toString(),
            copies: book.copies.toString()
        });
        setEditingId(book.id);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this book?')) return;

        if (isDemo) {
            saveDemoBooks(books.filter((b) => b.id !== id));
            showMessage('Book deleted successfully!', 'success');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/books/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                showMessage('Book deleted successfully!', 'success');
                fetchBooks();
            } else {
                showMessage('Failed to delete book', 'error');
            }
        } catch (error) {
            showMessage('Error: ' + error.message, 'error');
        }
    };

    const handleCancel = () => {
        setFormData({ title: '', author: '', year: '', copies: '' });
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
                <h2>{editingId ? '✏️ Edit Book' : '➕ Add New Book'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Book Title</label>
                            <input
                                type="text"
                                name="title"
                                className="form-input"
                                placeholder="Enter book title"
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Author Name</label>
                            <input
                                type="text"
                                name="author"
                                className="form-input"
                                placeholder="Enter author name"
                                value={formData.author}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Publication Year</label>
                            <input
                                type="number"
                                name="year"
                                className="form-input"
                                placeholder="e.g., 2024"
                                value={formData.year}
                                onChange={handleInputChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Number of Copies</label>
                            <input
                                type="number"
                                name="copies"
                                className="form-input"
                                placeholder="e.g., 5"
                                value={formData.copies}
                                onChange={handleInputChange}
                                required
                                min="0"
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn btn-primary">
                            {editingId ? '💾 Update Book' : '➕ Add Book'}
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
                <h2>📚 Books Collection</h2>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                        <div className="loading"></div>
                    </div>
                ) : books.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No books available. Add your first book above!
                    </p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Title</th>
                                <th>Author</th>
                                <th>Year</th>
                                <th>Copies</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {books.map((book) => (
                                <tr key={book.id}>
                                    <td data-label="ID">{book.id}</td>
                                    <td data-label="Title">{book.title}</td>
                                    <td data-label="Author">{book.author}</td>
                                    <td data-label="Year">{book.year}</td>
                                    <td data-label="Copies">
                                        <span className={`badge ${book.copies > 0 ? 'badge-success' : 'badge-warning'}`}>
                                            {book.copies} available
                                        </span>
                                    </td>
                                    <td data-label="Actions">
                                        <div className="table-actions">
                                            <button
                                                className="btn btn-primary btn-sm"
                                                onClick={() => handleEdit(book)}
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDelete(book.id)}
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

export default BooksSection;
