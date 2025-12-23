import { useState } from 'react';

const API_URL = 'http://localhost:3000/api';

function BorrowSection({ books, members, fetchBooks, fetchMembers }) {
    const [borrowData, setBorrowData] = useState({
        memberId: '',
        bookId: ''
    });
    const [returnData, setReturnData] = useState({
        memberId: '',
        bookId: ''
    });
    const [message, setMessage] = useState({ text: '', type: '' });

    const showMessage = (text, type) => {
        setMessage({ text, type });
        setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    };

    const handleBorrow = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/borrow`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    memberId: parseInt(borrowData.memberId),
                    bookId: parseInt(borrowData.bookId)
                })
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Book borrowed successfully!', 'success');
                setBorrowData({ memberId: '', bookId: '' });
                fetchBooks();
                fetchMembers();
            } else {
                showMessage(data.message || 'Failed to borrow book', 'error');
            }
        } catch (error) {
            showMessage('Error: ' + error.message, 'error');
        }
    };

    const handleReturn = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch(`${API_URL}/return`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    memberId: parseInt(returnData.memberId),
                    bookId: parseInt(returnData.bookId)
                })
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('Book returned successfully!', 'success');
                setReturnData({ memberId: '', bookId: '' });
                fetchBooks();
                fetchMembers();
            } else {
                showMessage(data.message || 'Failed to return book', 'error');
            }
        } catch (error) {
            showMessage('Error: ' + error.message, 'error');
        }
    };

    const getAvailableBooks = () => {
        return books.filter(book => book.copies > 0);
    };

    const getMemberBorrowedBooks = (memberId) => {
        const member = members.find(m => m.id === parseInt(memberId));
        if (!member) return [];

        return member.borrowedBooks
            .filter(b => !b.returnDate)
            .map(b => {
                const book = books.find(book => book.id === b.bookId);
                return book;
            })
            .filter(book => book !== undefined);
    };

    return (
        <div>
            {message.text && (
                <div className={`alert alert-${message.type}`}>
                    {message.text}
                </div>
            )}

            <div className="grid-2">
                <div className="card">
                    <h2>📤 Borrow Book</h2>
                    <form onSubmit={handleBorrow}>
                        <div className="form-group">
                            <label>Select Member</label>
                            <select
                                className="form-input"
                                value={borrowData.memberId}
                                onChange={(e) => setBorrowData({ ...borrowData, memberId: e.target.value })}
                                required
                            >
                                <option value="">Choose a member...</option>
                                {members.map(member => (
                                    <option key={member.id} value={member.id}>
                                        {member.name} ({member.email})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Select Book</label>
                            <select
                                className="form-input"
                                value={borrowData.bookId}
                                onChange={(e) => setBorrowData({ ...borrowData, bookId: e.target.value })}
                                required
                            >
                                <option value="">Choose a book...</option>
                                {getAvailableBooks().map(book => (
                                    <option key={book.id} value={book.id}>
                                        {book.title} by {book.author} ({book.copies} available)
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button type="submit" className="btn btn-success" style={{ width: '100%' }}>
                            📤 Borrow Book
                        </button>
                    </form>

                    {getAvailableBooks().length === 0 && (
                        <div className="alert alert-info" style={{ marginTop: '20px' }}>
                            ℹ️ No books available for borrowing at the moment.
                        </div>
                    )}
                </div>

                <div className="card">
                    <h2>📥 Return Book</h2>
                    <form onSubmit={handleReturn}>
                        <div className="form-group">
                            <label>Select Member</label>
                            <select
                                className="form-input"
                                value={returnData.memberId}
                                onChange={(e) => setReturnData({ ...returnData, memberId: e.target.value, bookId: '' })}
                                required
                            >
                                <option value="">Choose a member...</option>
                                {members.filter(m => m.borrowedBooks.some(b => !b.returnDate)).map(member => (
                                    <option key={member.id} value={member.id}>
                                        {member.name} ({member.borrowedBooks.filter(b => !b.returnDate).length} book(s))
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Select Book to Return</label>
                            <select
                                className="form-input"
                                value={returnData.bookId}
                                onChange={(e) => setReturnData({ ...returnData, bookId: e.target.value })}
                                required
                                disabled={!returnData.memberId}
                            >
                                <option value="">Choose a book...</option>
                                {getMemberBorrowedBooks(returnData.memberId).map(book => (
                                    <option key={book.id} value={book.id}>
                                        {book.title} by {book.author}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            📥 Return Book
                        </button>
                    </form>
                </div>
            </div>

            <div className="card">
                <h2>📊 Current Borrowing Status</h2>
                {members.filter(m => m.borrowedBooks.some(b => !b.returnDate)).length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                        No books are currently borrowed.
                    </p>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Member</th>
                                <th>Book</th>
                                <th>Author</th>
                                <th>Issue Date</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {members.flatMap(member =>
                                member.borrowedBooks
                                    .filter(b => !b.returnDate)
                                    .map(borrowRecord => {
                                        const book = books.find(b => b.id === borrowRecord.bookId);
                                        return book ? (
                                            <tr key={`${member.id}-${book.id}`}>
                                                <td data-label="Member">{member.name}</td>
                                                <td data-label="Book">{book.title}</td>
                                                <td data-label="Author">{book.author}</td>
                                                <td data-label="Issue Date">{borrowRecord.issueDate}</td>
                                                <td data-label="Status">
                                                    <span className="badge badge-warning">Borrowed</span>
                                                </td>
                                            </tr>
                                        ) : null;
                                    })
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default BorrowSection;
