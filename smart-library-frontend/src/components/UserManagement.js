import React, { useState, useEffect } from 'react';
import axios from 'axios';
import authHeader from '../services/authHeader';

const UserManagement = () => {
    const [users, setUsers] = useState([]);

    const fetchUsers = () => {
        axios.get('http://localhost:5001/api/admin/users', { headers: authHeader() })
            .then(res => setUsers(res.data))
            .catch(err => console.error(err));
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleRoleChange = (id, newRole) => {
        axios.patch(`http://localhost:5001/api/admin/users/${id}/role`, { role: newRole }, { headers: authHeader() })
            .then(() => { alert("Rol güncellendi!"); fetchUsers(); });
    };

    const handleDeleteUser = (id) => {
        if(window.confirm("Bu kullanıcıyı silmek istediğinize emin misiniz?")) {
            axios.delete(`http://localhost:5001/api/admin/users/${id}`, { headers: authHeader() })
                .then(() => { alert("Kullanıcı silindi!"); fetchUsers(); });
        }
    };

    return (
        <div style={{ marginTop: '20px' }}>
            <h3>👥 Kullanıcı Yönetimi</h3>
            <table className="user-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f4f4f4', textAlign: 'left' }}>
                        <th style={{ padding: '10px' }}>Ad Soyad</th>
                        <th style={{ padding: '10px' }}>E-posta</th>
                        <th style={{ padding: '10px' }}>Mevcut Rol</th>
                        <th style={{ padding: '10px' }}>İşlemler</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(u => (
                        <tr key={u.user_id} style={{ borderBottom: '1px solid #eee' }}>
                            <td style={{ padding: '10px' }}>{u.first_name} {u.last_name}</td>
                            <td style={{ padding: '10px' }}>{u.email}</td>
                            <td style={{ padding: '10px' }}><strong>{u.role}</strong></td>
                            <td style={{ padding: '10px', display: 'flex', gap: '5px' }}>
                                <button onClick={() => handleRoleChange(u.user_id, 'Librarian')} className="btn" style={{ backgroundColor: '#17a2b8', fontSize: '12px' }}>Personel Yap</button>
                                <button onClick={() => handleRoleChange(u.user_id, 'Student')} className="btn" style={{ backgroundColor: '#6c757d', fontSize: '12px' }}>Öğrenci Yap</button>
                                <button onClick={() => handleDeleteUser(u.user_id)} className="btn btn-delete" style={{ fontSize: '12px' }}>Sil</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default UserManagement;