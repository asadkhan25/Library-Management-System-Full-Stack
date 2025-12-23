// auth.js - Admin authentication
const admins = [
    { username: 'Admin1', password: 'admin' },
    { username: 'Admin2', password: 'admin' }
];

export function validateAdmin(username, password) {
    const admin = admins.find(a => a.username === username && a.password === password);
    return admin ? { username: admin.username } : null;
}
