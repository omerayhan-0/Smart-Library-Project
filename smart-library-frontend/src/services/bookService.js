import axios from 'axios';
import authHeader from './authHeader';

const API_URL = '/api/books';
const BORROW_URL = '/api/borrow';
const RETURN_URL = '/api/return'; //İade rotası

const getBooks = () => {
    return axios.get(API_URL, { headers: authHeader() }); 
};

const addBook = (bookData) => {
    return axios.post(API_URL, bookData, { headers: authHeader() });
};

const deleteBook = (id) => {
    return axios.delete(`${API_URL}/${id}`, { headers: authHeader() });
};

const borrowBook = (bookId) => {
    return axios.post(BORROW_URL, { book_id: bookId }, { headers: authHeader() });
};

// Öğrencinin kendi ödünç taleplerini getir
const getMyBorrowings = () => {
    return axios.get('/api/borrow/my-requests', { headers: authHeader() });
};

// İADE ETME FONKSİYONU ---
const returnBook = (borrowId) => {
    // Backend'de app.post('/api/return', ...) rotasına istek atar
    return axios.post(RETURN_URL, { borrow_id: borrowId }, { headers: authHeader() });
};

// Tüm ödünç taleplerini getir (Librarian için)
const getBorrowRequests = () => {
    return axios.get('/api/borrow/requests', { headers: authHeader() });
};

const updateBorrowStatus = (id, status) => {
    return axios.put(`/api/borrow/${id}/status`, { status }, { headers: authHeader() });
};



const bookService = {
    getBooks,
    addBook,
    deleteBook,
    borrowBook,
    returnBook,
    getBorrowRequests,
    updateBorrowStatus,
    getMyBorrowings,
};

export default bookService;