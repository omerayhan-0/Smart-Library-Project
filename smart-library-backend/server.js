// server.js
require('dotenv').config(); 
const { auth, authorize } = require('./middleware/auth');
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const app = express();
const PORT = 5001;

app.use(express.json());
app.use(cors());

const pool = new Pool({
    user: process.env.PGUSER,
    host: process.env.PGHOST,
    database: process.env.PGDATABASE,
    port: process.env.PGPORT,
});

// --- 1. AUTH ROTALARI ---
app.post('/api/auth/register', async (req, res) => {
    const { firstName, lastName, email, password, studentNumber, phoneNumber } = req.body;
    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const result = await pool.query(
            'INSERT INTO users (first_name, last_name, email, password_hash, student_number, phone_number, role) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING user_id, first_name, role',
            [firstName, lastName, email, hashedPassword, studentNumber, phoneNumber, 'Student']
        );
        res.status(201).json({ message: 'Başarıyla kaydedildi.', user: result.rows[0] });
    } catch (err) { res.status(500).json({ error: 'Kayıt hatası.' }); }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        const user = userResult.rows[0];
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ error: 'Geçersiz bilgiler.' });
        }
        const token = jwt.sign({ id: user.user_id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { id: user.user_id, name: user.first_name, role: user.role } });
    } catch (err) { res.status(500).json({ error: 'Giriş hatası.' }); }
});

// --- 2. KİTAP VE STOK ROTALARI ---
app.get('/api/books', auth, async (req, res) => {
    const result = await pool.query('SELECT * FROM books ORDER BY title ASC');
    res.json(result.rows);
});

app.post('/api/books', auth, authorize(['Librarian', 'Admin']), async (req, res) => {
    const { title, author, isbn, publisher, publication_year, stock_quantity, shelf_no } = req.body;
    try {
        await pool.query(
            'INSERT INTO books (title, author, isbn, publisher, publication_year, stock_quantity, available_stock, shelf_no) VALUES ($1, $2, $3, $4, $5, $6, $6, $7)',
            [title, author, isbn, publisher, publication_year, stock_quantity, shelf_no]
        );
        res.status(201).json({ message: 'Kitap ve raf bilgisi eklendi.' });
    } catch (err) { res.status(400).json({ error: 'ISBN zaten mevcut veya veri hatası.' }); }
});

app.patch('/api/books/:id/add-stock', auth, authorize(['Librarian', 'Admin']), async (req, res) => {
    const { amount } = req.body;
    try {
        const result = await pool.query(
            'UPDATE books SET stock_quantity = stock_quantity + $1, available_stock = available_stock + $1 WHERE book_id = $2 RETURNING *',
            [parseInt(amount), req.params.id]
        );
        res.json({ message: 'Stok güncellendi.', book: result.rows[0] });
    } catch (err) { res.status(500).json({ error: 'Hata.' }); }
});

// --- 3. ÖDÜNÇ VE TALEP İŞLEMLERİ (GÜNCELLENDİ) ---

app.post('/api/borrow', auth, authorize(['Student']), async (req, res) => {
    const { book_id } = req.body;
    const user_id = req.user.id;

    try {
        // 🌟 Kontrol: Aktif talep veya teslim edilmiş kitap var mı?
        const activeCheck = await pool.query(
            "SELECT * FROM borrowings WHERE user_id = $1 AND book_id = $2 AND status IN ('Beklemede', 'Onaylandı', 'Teslim Edildi')",
            [user_id, book_id]
        );
        if (activeCheck.rows.length > 0) {
            return res.status(400).json({ error: 'Bu kitap için zaten aktif bir talebiniz var.' });
        }

        // 🌟 Kontrol: Stok var mı?
        const stockCheck = await pool.query('SELECT available_stock FROM books WHERE book_id = $1', [book_id]);
        if (stockCheck.rows.length === 0 || stockCheck.rows[0].available_stock <= 0) {
            return res.status(400).json({ error: 'Üzgünüz, kitap stokta kalmadı.' });
        }

        await pool.query(
            'INSERT INTO borrowings (user_id, book_id, status, borrow_date) VALUES ($1, $2, $3, NOW())',
            [user_id, book_id, 'Beklemede']
        );
        res.status(201).json({ message: 'Ödünç talebiniz başarıyla oluşturuldu.' });
    } catch (err) { res.status(500).json({ error: 'İşlem başarısız oldu.' }); }
});

app.get('/api/borrow/my-requests', auth, async (req, res) => {
    const result = await pool.query(`
        SELECT b.*, k.title FROM borrowings b 
        JOIN books k ON b.book_id = k.book_id 
        WHERE b.user_id = $1 ORDER BY b.borrow_date DESC`, [req.user.id]);
    res.json(result.rows);
});

app.get('/api/borrow/requests', auth, authorize(['Librarian', 'Admin']), async (req, res) => {
    const result = await pool.query(`
        SELECT b.*, u.first_name, u.last_name, bk.title FROM borrowings b 
        JOIN users u ON b.user_id = u.user_id 
        JOIN books bk ON b.book_id = bk.book_id 
        WHERE b.status != 'İade Edildi' ORDER BY b.borrow_date DESC`);
    res.json(result.rows);
});

// 🌟 GÜNCELLEME: Durum Güncelleme ve Stok Yönetimi (Librarian)
app.put('/api/borrow/:id/status', auth, authorize(['Librarian', 'Admin']), async (req, res) => {
    const { status } = req.body; 
    const { id } = req.params;
    const client = await pool.connect();

    try {
        await client.query('BEGIN');
        const borrowRes = await client.query('SELECT book_id, status FROM borrowings WHERE borrow_id = $1', [id]);
        if (borrowRes.rows.length === 0) throw new Error('Talep bulunamadı.');

        const { book_id, status: oldStatus } = borrowRes.rows[0];

        // Teslim edildiğinde stok düş
        if (status === 'Teslim Edildi' && oldStatus !== 'Teslim Edildi') {
            await client.query('UPDATE books SET available_stock = available_stock - 1 WHERE book_id = $1', [book_id]);
        } 
        // İade edildiğinde stok artır
        else if (status === 'İade Edildi' && oldStatus === 'Teslim Edildi') {
            await client.query('UPDATE books SET available_stock = available_stock + 1 WHERE book_id = $1', [book_id]);
            await client.query('UPDATE borrowings SET return_date = NOW() WHERE borrow_id = $1', [id]);
        }

        await client.query('UPDATE borrowings SET status = $1 WHERE borrow_id = $2', [status, id]);
        await client.query('COMMIT');
        res.json({ message: 'Durum güncellendi.' });
    } catch (err) {
        await client.query('ROLLBACK');
        res.status(500).json({ error: 'Güncelleme hatası: ' + err.message });
    } finally { client.release(); }
});

// --- 4. ADMIN ROTALARI ---
app.get('/api/admin/users', auth, authorize(['Admin']), async (req, res) => {
    const result = await pool.query('SELECT user_id, first_name, last_name, email, role FROM users ORDER BY user_id ASC');
    res.json(result.rows);
});

app.delete('/api/admin/users/:id', auth, authorize(['Admin']), async (req, res) => {
    try {
        await pool.query('DELETE FROM users WHERE user_id = $1', [req.params.id]);
        res.json({ message: 'Kullanıcı silindi.' });
    } catch (err) { res.status(400).json({ error: 'Aktif kaydı olan kullanıcı silinemez.' }); }
});

app.patch('/api/admin/users/:id/role', auth, authorize(['Admin']), async (req, res) => {
    await pool.query('UPDATE users SET role = $1 WHERE user_id = $2', [req.body.role, req.params.id]);
    res.json({ message: 'Rol güncellendi.' });
});

app.get('/api/admin/stats', auth, authorize(['Admin']), async (req, res) => {
    const stats = await pool.query(`
        SELECT (SELECT COUNT(*) FROM books) as total_books, 
        (SELECT COUNT(*) FROM borrowings WHERE status = 'Teslim Edildi') as active_loans`);
    const top = await pool.query(`
        SELECT bk.title, COUNT(b.borrow_id) as count FROM borrowings b 
        JOIN books bk ON b.book_id = bk.book_id 
        GROUP BY bk.title ORDER BY count DESC LIMIT 5`);
    res.json({ stats: stats.rows[0], topBooks: top.rows });
});

app.listen(PORT, () => console.log(`Sunucu http://localhost:${PORT} çalışıyor.`));