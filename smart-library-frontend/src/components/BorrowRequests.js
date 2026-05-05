import React, { useState, useEffect } from 'react';
import bookService from '../services/bookService';

const BorrowRequests = () => {
    const [requests, setRequests] = useState([]);

    const fetchRequests = async () => {
        try {
            const res = await bookService.getBorrowRequests();
            setRequests(res.data);
        } catch (error) {
            console.error("Talepler yüklenemedi", error);
        }
    };

    useEffect(() => { fetchRequests(); }, []);

    const handleUpdate = async (id, newStatus) => {
        try {
            await bookService.updateBorrowStatus(id, newStatus);
            alert(`Durum '${newStatus}' olarak güncellendi.`);
            fetchRequests();
        } catch (error) {
            alert("Güncelleme başarısız.");
        }
    };

    return (
        <div style={{ padding: '20px', border: '1px solid #ddd', borderRadius: '8px', marginTop: '20px' }}>
            <h3>📋 Ödünç Talepleri Yönetimi</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f4f4f4' }}>
                        <th style={tdStyle}>Öğrenci</th>
                        <th style={tdStyle}>Kitap</th>
                        <th style={tdStyle}>Durum</th>
                        <th style={tdStyle}>İşlemler</th>
                    </tr>
                </thead>
                <tbody>
                    {requests.map(req => (
                        <tr key={req.borrow_id}>
                            <td style={tdStyle}>{req.first_name} {req.last_name}</td>
                            <td style={tdStyle}>{req.title}</td>
                            <td style={tdStyle}><strong>{req.status}</strong></td>
                            <td style={tdStyle}>
                                {req.status === 'Beklemede' && <button onClick={() => handleUpdate(req.borrow_id, 'Onaylandı')} style={btnStyle('#28a745')}>Onayla</button>}
                                {req.status === 'Onaylandı' && <button onClick={() => handleUpdate(req.borrow_id, 'Teslim Edildi')} style={btnStyle('#007bff')}>Teslim Et</button>}
                                {req.status === 'Teslim Edildi' && <button onClick={() => handleUpdate(req.borrow_id, 'İade Edildi')} style={btnStyle('#17a2b8')}>İade Al</button>}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const tdStyle = { border: '1px solid #ddd', padding: '10px', textAlign: 'left' };
const btnStyle = (color) => ({ backgroundColor: color, color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', marginRight: '5px' });

export default BorrowRequests;