import React, { useState, useEffect } from 'react';
import axios from 'axios';
import authHeader from '../services/authHeader';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ total_books: 0, active_loans: 0 });
    const [topBooks, setTopBooks] = useState([]);

    useEffect(() => {
        // Backend'deki /api/admin/stats rotasından verileri çekiyoruz
        axios.get('/api/admin/stats', { headers: authHeader() })
            .then(res => {
                setStats(res.data.stats);
                setTopBooks(res.data.topBooks);
            })
            .catch(err => console.error("Raporlar yüklenemedi", err));
    }, []);

    return (
        <div style={{ padding: '20px', backgroundColor: '#f4f7f6', borderRadius: '10px', marginTop: '30px' }}>
            <h2>📊 Yönetici Raporları ve Analizler</h2>
            <hr />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
                <div style={cardStyle('#007bff')}>
                    <h3>📚 Toplam Kitap</h3>
                    <p style={{ fontSize: '2rem', margin: 0 }}>{stats.total_books}</p>
                </div>
                <div style={cardStyle('#28a745')}>
                    <h3>📖 Aktif Emanetler</h3>
                    <p style={{ fontSize: '2rem', margin: 0 }}>{stats.active_loans}</p>
                </div>
            </div>

            <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                <h3>🔥 En Çok Ödünç Alınan Kitaplar</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '2px solid #eee' }}>
                            <th style={{ padding: '10px' }}>Kitap Adı</th>
                            <th style={{ padding: '10px' }}>Ödünç Sayısı</th>
                        </tr>
                    </thead>
                    <tbody>
                        {topBooks.map((book, index) => (
                            <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={{ padding: '10px' }}>{book.title}</td>
                                <td style={{ padding: '10px' }}>{book.count} kez</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const cardStyle = (color) => ({
    backgroundColor: color,
    color: 'white',
    padding: '20px',
    borderRadius: '10px',
    textAlign: 'center'
});

export default AdminDashboard;