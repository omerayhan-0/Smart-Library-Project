import React, { useState } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import BookList from './components/BookList';
import authService from './services/authService';

function App() {
  const [currentUser, setCurrentUser] = useState(authService.getCurrentUser());
  const [showRegister, setShowRegister] = useState(false);

  const handleLoginSuccess = () => {
    setCurrentUser(authService.getCurrentUser());
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setShowRegister(false);
  };

  return (
    <div className="App" style={{ fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
      {/* ÜST BİLGİ ÇUBUĞU (HEADER) */}
      <header style={headerStyle}>
        <h1>📚 Akıllı Kütüphane Sistemi</h1>
        {currentUser && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <span>
              Hoş Geldiniz, <strong>{currentUser.user.first_name}</strong> 
              ({currentUser.user.role === 'Librarian' ? 'Kütüphaneci' : currentUser.user.role === 'Admin' ? 'Yönetici' : 'Öğrenci'})
            </span>
            <button onClick={handleLogout} style={logoutButtonStyle}>Çıkış Yap</button>
          </div>
        )}
      </header>

      {/* ANA İÇERİK ALANI */}
      <main style={{ padding: '20px' }}>
        {currentUser ? (
          <BookList userRole={currentUser.user.role} />
        ) : (
          showRegister ? (
            <Register onSwitchToLogin={() => setShowRegister(false)} />
          ) : (
            <div style={{ textAlign: 'center' }}>
              <Login onLoginSuccess={handleLoginSuccess} />
              <div style={{ marginTop: '20px' }}>
                <span>Henüz bir hesabınız yok mu? </span>
                <button 
                  onClick={() => setShowRegister(true)} 
                  style={linkButtonStyle}
                >
                  Buradan Kayıt Olun
                </button>
              </div>
            </div>
          )
        )}
      </main>
    </div>
  );
}

// --- STİLLER ---
const headerStyle = {
  backgroundColor: '#2c3e50',
  color: 'white',
  padding: '10px 30px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
};

const logoutButtonStyle = {
  backgroundColor: '#e74c3c',
  color: 'white',
  border: 'none',
  padding: '8px 15px',
  borderRadius: '4px',
  cursor: 'pointer',
  fontWeight: 'bold'
};

const linkButtonStyle = {
  background: 'none',
  border: 'none',
  color: '#3498db',
  textDecoration: 'underline',
  cursor: 'pointer',
  fontSize: '16px'
};

export default App;