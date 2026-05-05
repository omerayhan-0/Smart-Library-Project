import React, { useState } from 'react';
import authService from '../services/authService';

const Register = ({ onSwitchToLogin }) => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        studentNumber: '',
        phoneNumber: ''
    });
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await authService.register(formData);
            setMessage('✅ Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
            setTimeout(() => onSwitchToLogin(), 2000); // 2 saniye sonra giriş ekranına atar
        } catch (error) {
            setMessage('❌ ' + (error.response?.data?.error || 'Kayıt sırasında bir hata oluştu.'));
        }
    };

    return (
        <div style={formContainerStyle}>
            <h2>Öğrenci Kaydı</h2>
            <form onSubmit={handleRegister}>
                <input name="firstName" placeholder="Ad" onChange={handleChange} required style={inputStyle} />
                <input name="lastName" placeholder="Soyad" onChange={handleChange} required style={inputStyle} />
                <input name="email" type="email" placeholder="E-posta" onChange={handleChange} required style={inputStyle} />
                <input name="password" type="password" placeholder="Şifre (En az 8 karakter, 1 büyük, 1 sayı)" onChange={handleChange} required style={inputStyle} />
                <input name="studentNumber" placeholder="Öğrenci Numarası" onChange={handleChange} required style={inputStyle} />
                <input name="phoneNumber" placeholder="Telefon (Opsiyonel)" onChange={handleChange} style={inputStyle} />
                <button type="submit" style={buttonStyle}>Kayıt Ol</button>
            </form>
            {message && <p style={{ marginTop: '10px' }}>{message}</p>}
            <p style={{ marginTop: '15px' }}>
                Zaten hesabınız var mı? <button onClick={onSwitchToLogin} style={linkButtonStyle}>Giriş Yap</button>
            </p>
        </div>
    );
};

// Stiller
const formContainerStyle = { maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' };
const inputStyle = { width: '100%', padding: '10px', marginBottom: '10px', boxSizing: 'border-box' };
const buttonStyle = { width: '100%', padding: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' };
const linkButtonStyle = { background: 'none', border: 'none', color: '#007bff', textDecoration: 'underline', cursor: 'pointer' };

export default Register;