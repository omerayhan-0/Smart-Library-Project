import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';

const MyRequests = () => {
    const [myRequests, setMyRequests] = useState([]);

    useEffect(() => {
        bookService.getMyBorrowings()
            .then(res => setMyRequests(res.data))
            .catch(err => console.error("Taleplerim yüklenemedi", err));
    }, []);

    return (
        <div style={{ marginTop: '20px' }}>
            <h3>🕒 Ödünç Taleplerim ve Geçmişim</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '8px', overflow: 'hidden' }}>
                <thead style={{ backgroundColor: '#f8f9fa' }}>
                    <tr>
                        <th style={thStyle}>Kitap Adı</th>
                        <th style={thStyle}>Talep Tarihi</th>
                        <th style={thStyle}>Durum</th>
                    </tr>
                </thead>
                <tbody>
                    {myRequests.length === 0 ? (
                        <tr><td colSpan="3" style={{ textAlign: 'center', padding: '20px' }}>Henüz bir talebiniz bulunmuyor.</td></tr>
                    ) : (
                        myRequests.map(req => (
                            <tr key={req.borrow_id} style={{ borderBottom: '1px solid #eee' }}>
                                <td style={tdStyle}>{req.title}</td>
                                <td style={tdStyle}>{new Date(req.borrow_date).toLocaleDateString('tr-TR')}</td>
                                <td style={tdStyle}>
                                    <span style={statusBadgeStyle(req.status)}>{req.status}</span>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

const thStyle = { padding: '12px', textAlign: 'left', borderBottom: '2px solid #dee2e6' };
const tdStyle = { padding: '12px' };
const statusBadgeStyle = (status) => ({
    padding: '5px 10px',
    borderRadius: '15px',
    fontSize: '12px',
    fontWeight: 'bold',
    backgroundColor: status === 'Beklemede' ? '#ffc107' : status === 'Onaylandı' ? '#28a745' : status === 'Teslim Edildi' ? '#007bff' : '#6c757d',
    color: status === 'Beklemede' ? '#000' : '#fff'
});

export default MyRequests;