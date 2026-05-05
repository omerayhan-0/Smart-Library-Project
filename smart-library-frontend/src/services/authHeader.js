// src/services/authHeader.js

const authHeader = () => {
    const user = JSON.parse(localStorage.getItem('user'));

    if (user && user.token) {
        // Express backend'imiz Bearer token bekliyor
        return { Authorization: 'Bearer ' + user.token };
    } else {
        return {};
    }
};

export default authHeader;