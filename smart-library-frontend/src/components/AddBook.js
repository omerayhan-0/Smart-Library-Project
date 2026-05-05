import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';
import axios from 'axios';
import authHeader from '../services/authHeader';

const AddBook = ({ onBookAdded }) => {
    // --- State Yönetimi ---
    const [book, setBook] = useState({
        title: '', 
        author: '', 
        isbn: '', 
        publisher: '', 
        publication_year: '', 
        stock_quantity: '',
        shelf_no: '' 
    });
    
    const [allBooks, setAllBooks] = useState([]);
    const [selectedBookId, setSelectedBookId] = useState('');
    const [addAmount, setAddAmount] = useState(1);
    const [message, setMessage] = useState('');

    const fetchAllBooks = async () => {
        try {
            const response = await bookService.getBooks();
            setAllBooks(response.data);
        } catch (error) {
            console.error("Kitaplar yüklenemedi", error);
        }
    };

    useEffect(() => {
        fetchAllBooks();
    }, [onBookAdded]);

    // --- 1. Yeni Kitap Ekleme Fonksiyonu ---
    const handleNewBookSubmit = async (e) => {
        e.preventDefault();
        setMessage('Ekleniyor...');
        try {
            await bookService.addBook(book); // Backend'e shelf_no ile birlikte gider
            setMessage('✅ Yeni kitap ve raf bilgisi başarıyla eklendi!');
            setBook({ 
                title: '', author: '', isbn: '', publisher: '', 
                publication_year: '', stock_quantity: '', shelf_no: '' 
            });
            if (onBookAdded) onBookAdded();
            fetchAllBooks();
        } catch (error) {
            setMessage('❌ ' + (error.response?.data?.error || 'Hata oluştu.'));
        }
    };

    // --- 2. Mevcut Stoğu Arttırma Fonksiyonu ---
    const handleAddStock = async (e) => {
        e.preventDefault();
        if (!selectedBookId) return alert("Lütfen bir kitap seçin.");
        
        try {
            await axios.patch(`http://localhost:5001/api/books/${selectedBookId}/add-stock`, 
                { amount: addAmount }, 
                { headers: authHeader() }
            );
            setMessage('✅ Stok başarıyla güncellendi!');
            setSelectedBookId('');
            setAddAmount(1);
            if (onBookAdded) onBookAdded();
            fetchAllBooks();
        } catch (error) {
            setMessage('❌ Stok güncellenemedi.');
        }
    };

    const handleChange = (e) => {
        setBook({ ...book, [e.target.name]: e.target.value });
    };

    return (
        <div className="add-book-container">
            {}
            <div className="form-section" style={{ borderBottom: '2px solid #eee', paddingBottom: '30px' }}>
                <h3>➕ Yeni Kitap Ekle</h3>
                <form onSubmit={handleNewBookSubmit}>
                    <div className="input-grid">
                        <input name="title" placeholder="Kitap Adı" value={book.title} onChange={handleChange} required className="search-input" />
                        <input name="author" placeholder="Yazar" value={book.author} onChange={handleChange} required className="search-input" />
                        <input name="isbn" placeholder="ISBN Numarası" value={book.isbn} onChange={handleChange} required className="search-input" />
                        <input name="publisher" placeholder="Yayınevi" value={book.publisher} onChange={handleChange} className="search-input" />
                        <input name="publication_year" type="number" placeholder="Basım Yılı" value={book.publication_year} onChange={handleChange} required className="search-input" />
                        <input name="stock_quantity" type="number" placeholder="Stok Adedi" value={book.stock_quantity} onChange={handleChange} required className="search-input" />
                        {/* 🌟 YENİ: Raf No Giriş Alanı */}
                        <input 
                            name="shelf_no" 
                            placeholder="Raf No (Örn: YAZ-101 / Yazılım)" 
                            value={book.shelf_no} 
                            onChange={handleChange} 
                            required 
                            className="search-input" 
                            style={{ gridColumn: 'span 2', border: '2px solid #28a745' }} 
                        />
                    </div>
                    <button type="submit" className="btn" style={{ backgroundColor: '#28a745', marginTop: '15px' }}>
                        Sisteme Kaydet
                    </button>
                </form>
            </div>

            {/* ALT KISIM: HIZLI STOK ARTTIRMA */}
            <div className="form-section" style={{ marginTop: '30px' }}>
                <h3>📈 Mevcut Kitap Stoğunu Arttır</h3>
                <p style={{ fontSize: '13px', color: '#666', marginBottom: '15px' }}>
                    Var olan bir kitabın adet miktarını hızlıca yükseltin.
                </p>
                
                <form onSubmit={handleAddStock} style={{ 
                    display: 'flex', gap: '15px', alignItems: 'center', justifyContent: 'flex-start', flexWrap: 'nowrap' 
                }}>
                    <div style={{ flex: '3' }}>
                        <select className="search-input" value={selectedBookId} onChange={(e) => setSelectedBookId(e.target.value)} style={{ margin: 0 }}>
                            <option value="">-- Kitap Seçin --</option>
                            {allBooks.map(b => (
                                <option key={b.book_id} value={b.book_id}>
                                    {b.title} (Mevcut: {b.stock_quantity} | Raf: {b.shelf_no || 'Yok'})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ flex: '1' }}>
                        <input type="number" className="search-input" min="1" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} style={{ margin: 0 }} />
                    </div>

                    <button type="submit" className="btn btn-borrow" style={{ height: '46px', padding: '0 25px', whiteSpace: 'nowrap' }}>
                        Stok Ekle
                    </button>
                </form>
            </div>

            {/* BİLDİRİM MESAJI */}
            {message && (
                <div style={{
                    marginTop: '20px', padding: '10px', borderRadius: '5px',
                    backgroundColor: message.includes('✅') ? '#d4edda' : '#f8d7da',
                    color: message.includes('✅') ? '#155724' : '#721c24',
                    textAlign: 'center', fontWeight: 'bold'
                }}>
                    {message}
                </div>
            )}
        </div>
    );
};

export default AddBook;