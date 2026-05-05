const jwt = require('jsonwebtoken');

// 1. JWT Token Doğrulama Middleware'i
const auth = (req, res, next) => {
    // Header'dan token'ı al (Örn: Authorization: Bearer <TOKEN>)
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        // Token yoksa 401 Unauthorized hatası döndür
        return res.status(401).json({ error: 'Erişim reddedildi. Token sağlanmadı.' });
    }

    try {
        // Token'ı JWT Secret ile doğrulama
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Token içindeki kullanıcı (id ve role) bilgilerini istek objesine ekle
        req.user = decoded; 
        
        next(); // Bir sonraki middleware'e veya rota fonksiyonuna geç
    } catch (error) {
        // Token geçersizse 401 Unauthorized hatası döndür
        res.status(401).json({ error: 'Geçersiz token.' });
    }
};

// 2. Rol Kontrol Fonksiyonu (Proje Kriteri: RBAC)
// Bu fonksiyon, belirli bir rol için middleware oluşturur
const authorize = (allowedRoles) => {
    return (req, res, next) => {
        // Token doğrulamasından gelen kullanıcı rolünü kontrol et
        if (!allowedRoles.includes(req.user.role)) {
            // Kullanıcının rolü izin verilen roller arasında değilse 403 Forbidden döndür
            return res.status(403).json({ 
                error: 'Bu işleme yetkiniz bulunmamaktadır.' 
            });
        }
        next(); // Yetkili ise devam et
    };
};

module.exports = { auth, authorize };