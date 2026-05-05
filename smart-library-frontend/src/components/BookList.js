import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';
import AddBook from './AddBook';
import BorrowRequests from './BorrowRequests';
import MyRequests from './MyRequests'; 
import UserManagement from './UserManagement';
import AdminDashboard from './AdminDashboard';
import './BookList.css';

const BookList = ({ userRole }) => {
    const [books, setBooks] = useState([]);
    const [borrowIdToReturn, setBorrowIdToReturn] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('books');
    const [selectedBook, setSelectedBook] = useState(null);

    useEffect(() => { fetchBooks(); }, []);

    const fetchBooks = async () => {
        try {
            const response = await bookService.getBooks();
            setBooks(response.data);
        } catch (error) {
            console.error("Kitaplar çekilemedi", error);
        }
    };

    const handleDelete = async (e, id, title) => {
        e.stopPropagation();
        if (window.confirm(`"${title}" silinsin mi?`)) {
            try {
                await bookService.deleteBook(id);
                alert("Başarıyla silindi.");
                fetchBooks();
            } catch (error) {
                alert("Hata oluştu.");
            }
        }
    };

    const handleBorrow = async (e, id) => {
        e.stopPropagation();
        try {
            const response = await bookService.borrowBook(id);
            alert(`✅ ${response.data.message}`);
            fetchBooks();
        } catch (error) {
            // Backend'den gelen spesifik hata mesajını yakala
            const errorMessage = error.response?.data?.error || "Ödünç alma işlemi başarısız.";
            alert("❌ " + errorMessage); 
        }
    };

    const handleReturn = async () => {
        if (!borrowIdToReturn) return alert("ID girin.");
        try {
            await bookService.returnBook(borrowIdToReturn);
            alert("İade alındı.");
            setBorrowIdToReturn('');
            fetchBooks();
        } catch (error) {
            alert("İade başarısız.");
        }
    };

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="booklist-container">
            <div className="tab-container">
                <button className={`tab-button ${activeTab === 'books' ? 'active' : ''}`} onClick={() => setActiveTab('books')}>📚 Kitaplar</button>
                {userRole === 'Student' && <button className={`tab-button ${activeTab === 'myRequests' ? 'active' : ''}`} onClick={() => setActiveTab('myRequests')}>🕒 Taleplerim</button>}
                {userRole === 'Librarian' && (
                    <>
                        <button className={`tab-button ${activeTab === 'requests' ? 'active' : ''}`} onClick={() => setActiveTab('requests')}>📋 Talepler</button>
                        <button className={`tab-button ${activeTab === 'addBook' ? 'active' : ''}`} onClick={() => setActiveTab('addBook')}>➕ Stok Yönetimi</button>
                        <button className={`tab-button ${activeTab === 'return' ? 'active' : ''}`} onClick={() => setActiveTab('return')}>🔄 İade Al</button>
                    </>
                )}
                {userRole === 'Admin' && (
                    <>
                        <button className={`tab-button ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>👥 Üyeler</button>
                        <button className={`tab-button ${activeTab === 'reports' ? 'active' : ''}`} onClick={() => setActiveTab('reports')}>📊 Raporlar</button>
                    </>
                )}
            </div>

            <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid #eee' }} />

            {activeTab === 'books' && (
                <div className="fade-in">
                    <h2>📖 Mevcut Kitaplar</h2>
                    <input className="search-input" placeholder="🔍 Kitap veya yazar ara..." onChange={(e) => setSearchTerm(e.target.value)} />
                    <ul style={{ padding: 0 }}>
                        {filteredBooks.map((book) => (
                            <li key={book.book_id} className="book-card" onClick={() => setSelectedBook(book)} style={{ cursor: 'pointer' }}>
                                <div>
                                    <strong style={{ fontSize: '1.2rem' }}>{book.title}</strong>
                                    <div style={{color:'#666', marginTop: '5px'}}>{book.author} | {book.publication_year}</div>
                                    <div style={{ fontSize: '13px', color: '#27ae60', marginTop: '5px', fontWeight: 'bold' }}>📍 Konum: {book.shelf_no || 'Temsilciye Sorunuz'}</div>
                                    <div className={`status-badge ${book.available_stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                                        Stok: {book.available_stock} / {book.stock_quantity}
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    {userRole === 'Librarian' && <button className="btn btn-delete" onClick={(e) => handleDelete(e, book.book_id, book.title)}>🗑️ Sil</button>}
                                    {userRole === 'Student' && (
                                        <button 
                                            className={`btn ${book.available_stock <= 0 ? 'btn-disabled' : 'btn-borrow'}`} 
                                            onClick={(e) => handleBorrow(e, book.book_id)} 
                                            disabled={book.available_stock <= 0}
                                        >
                                            {book.available_stock <= 0 ? '🚫 Stokta Yok' : '📖 Ödünç Al'}
                                        </button>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* --- KİTAP DETAY MODALI --- */}
            {selectedBook && (
                <div className="modal-overlay" onClick={() => setSelectedBook(null)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <button className="close-btn" onClick={() => setSelectedBook(null)}>×</button>
                        <h2 style={{ color: '#2c3e50', marginBottom: '10px' }}>📖 Kitap Bilgileri</h2>
                        <div className="shelf-box">
                            <p style={{ margin: 0, fontSize: '14px', color: '#555' }}>Fiziksel Konum (Raf):</p>
                            <div className="shelf-badge">{selectedBook.shelf_no || 'Bilinmiyor'}</div>
                        </div>
                        <div className="modal-body">
                            <p><strong>Kitap Adı:</strong> {selectedBook.title}</p>
                            <p><strong>Yazar:</strong> {selectedBook.author}</p>
                            <p><strong>ISBN:</strong> {selectedBook.isbn}</p>
                            <p><strong>Yayınevi:</strong> {selectedBook.publisher || 'Belirtilmemiş'}</p>
                            <p><strong>Basım Yılı:</strong> {selectedBook.publication_year}</p>
                            <p><strong>Durum:</strong> {selectedBook.available_stock > 0 ? '✅ Rafta Mevcut' : '❌ Ödünçte / Stok Yok'}</p>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'myRequests' && <MyRequests />}
            {activeTab === 'requests' && <BorrowRequests />}
            {activeTab === 'addBook' && <AddBook onBookAdded={fetchBooks} />}
            {activeTab === 'users' && <UserManagement />}
            {activeTab === 'reports' && <AdminDashboard />}
            {activeTab === 'return' && (
                <div className="return-panel">
                    <h3>🔄 Hızlı İade Al</h3>
                    <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                        <input placeholder="İade No (Borrow ID)" value={borrowIdToReturn} onChange={(e) => setBorrowIdToReturn(e.target.value)} className="search-input" style={{ marginBottom: 0 }} />
                        <button className="btn" style={{backgroundColor:'#17a2b8', whiteSpace: 'nowrap'}} onClick={handleReturn}>İadeyi Tamamla</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookList;