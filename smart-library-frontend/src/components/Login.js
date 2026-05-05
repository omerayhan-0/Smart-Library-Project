import React, { useState } from 'react';
import authService from '../services/authService';

// onLoginSuccess prop'unu kabul et
const Login = ({ onLoginSuccess }) => { 
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState(''); 

    const handleLogin = async (e) => {
        e.preventDefault(); 
        setMessage(''); 

        try {
            // Giriş servisini çağır
            const response = await authService.login(email, password);
            
            setMessage('Giriş başarılı! Hoş geldiniz.');
            console.log('Kullanıcı giriş yaptı:', response);

            // KRİTİK: Giriş başarılı olduğunda App.js'e bildir
            if (onLoginSuccess) {
                onLoginSuccess(); 
            }

        } catch (error) {
            console.error('Giriş Hatası:', error.response);
            const errorMessage = error.response && error.response.data && error.response.data.error 
                               ? error.response.data.error 
                               : 'Giriş başarısız oldu. Bilgilerinizi kontrol edin.';
            setMessage(errorMessage);
        }
    };

    return (
        
        <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '5px' }}>
            <h2>Giriş Yap</h2>
            
            <form onSubmit={handleLogin}>
                {/* ... inputlar ... */}
                <div style={{ marginBottom: '15px' }}>
                    <label>E-posta:</label>
                    <input 
                        type="email" 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        required 
                        style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                    />
                </div>
                
                <div style={{ marginBottom: '15px' }}>
                    <label>Şifre:</label>
                    <input 
                        type="password" 
                        value={password} 
                        onChange={(e) => setPassword(e.target.value)} 
                        required 
                        style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                    />
                </div>
                
                <button type="submit" style={{ width: '100%', padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                    Giriş Yap
                </button>
            </form>

            {message && (
                <p style={{ marginTop: '15px', color: message.includes('başarılı') ? 'green' : 'red' }}>
                    {message}
                </p>
            )}
        </div>
    );
};

export default Login;