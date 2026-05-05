import axios from 'axios';

// Backend'deki register rotası
const API_URL = '/api/auth'; 

// Kullanıcı Kayıt Fonksiyonu
const register = (userData) => {
    // Axios otomatik olarak proxy ayarını kullanır
    return axios.post(API_URL + '/register', userData); 
};

// Kullanıcı Giriş Fonksiyonu
const login = (email, password) => {
    return axios.post(API_URL + '/login', { email, password })
        .then((response) => {
            if (response.data.token) {
                // Token'ı local storage'a kaydet (Oturumu sürdürmek için)
                localStorage.setItem('user', JSON.stringify(response.data));
            }
            return response.data;
        });
};

// Çıkış (Logout) Fonksiyonu
const logout = () => {
    localStorage.removeItem('user');
};

// Local storage'dan anlık kullanıcı bilgisini alma
const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem('user'));
};

const authService = {
    register,
    login,
    logout,
    getCurrentUser,
};

export default authService;