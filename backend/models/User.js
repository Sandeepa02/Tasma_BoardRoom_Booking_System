const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { normalizeDepartment } = require('../config/departments');

function normalizeUser(row) {
    if (!row) return null;
    return {
        ...row,
        department: normalizeDepartment(row.department),
        fullDay: !!row.fullDay
    };
}

function isBcryptHash(password) {
    return typeof password === 'string' && (password.startsWith('$2a$') || password.startsWith('$2b$'));
}

async function hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
}

async function preparePasswordForStore(password) {
    if (!password) return password;
    if (isBcryptHash(password)) return password;
    return hashPassword(password);
}

async function comparePassword(candidatePassword, storedPassword) {
    if (!storedPassword) return false;
    // Backward compatibility: legacy plain text password
    if (!isBcryptHash(storedPassword)) {
        return storedPassword === candidatePassword;
    }
    return bcrypt.compare(candidatePassword, storedPassword);
}

async function findByEmail(email) {
    const normalized = (email || '').trim().toLowerCase();
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [normalized]);
    return normalizeUser(rows[0]);
}

async function findById(id) {
    const [rows] = await pool.query('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return normalizeUser(rows[0]);
}

async function count(filter = {}) {
    const clauses = [];
    const params = [];
    if (filter.role) { clauses.push('role = ?'); params.push(filter.role); }
    if (filter.status) { clauses.push('status = ?'); params.push(filter.status); }
    if (filter.department) { clauses.push('department = ?'); params.push(normalizeDepartment(filter.department)); }
    if (filter.idNe) { clauses.push('id <> ?'); params.push(filter.idNe); }
    if (filter.email) { clauses.push('email = ?'); params.push(filter.email.trim().toLowerCase()); }
    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    const [rows] = await pool.query(`SELECT COUNT(*) AS count FROM users ${where}`, params);
    return rows[0] ? Number(rows[0].count) : 0;
}

async function listAll() {
    const [rows] = await pool.query(
        'SELECT id, email, fullName, empId, department, role, status, createdAt, updatedAt FROM users ORDER BY createdAt DESC'
    );
    return rows.map(normalizeUser);
}

async function create(user) {
    const id = user.id || ('USR-' + Date.now());
    const email = (user.email || '').trim().toLowerCase();
    const password = await preparePasswordForStore(user.password);
    const fullName = (user.fullName || '').trim();
    const empId = (user.empId || '').trim();
    const department = normalizeDepartment(user.department);
    const role = user.role || 'employee';
    const status = user.status || 'approved';

    await pool.query(
        `INSERT INTO users (id, email, password, fullName, empId, department, role, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, email, password, fullName, empId, department, role, status]
    );
    return findById(id);
}

async function updateById(id, updates) {
    const fields = [];
    const params = [];

    if (updates.email !== undefined) { fields.push('email = ?'); params.push(updates.email.trim().toLowerCase()); }
    if (updates.password !== undefined) { fields.push('password = ?'); params.push(await preparePasswordForStore(updates.password)); }
    if (updates.fullName !== undefined) { fields.push('fullName = ?'); params.push(String(updates.fullName).trim()); }
    if (updates.empId !== undefined) { fields.push('empId = ?'); params.push(String(updates.empId).trim()); }
    if (updates.department !== undefined) { fields.push('department = ?'); params.push(normalizeDepartment(updates.department)); }
    if (updates.role !== undefined) { fields.push('role = ?'); params.push(updates.role); }
    if (updates.status !== undefined) { fields.push('status = ?'); params.push(updates.status); }

    if (fields.length === 0) return findById(id);

    params.push(id);
    await pool.query(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);
    return findById(id);
}

async function removeByEmailsOrIds({ emails = [], ids = [] } = {}) {
    const clauses = [];
    const params = [];
    if (emails.length) {
        clauses.push(`email IN (${emails.map(() => '?').join(',')})`);
        params.push(...emails.map(e => e.trim().toLowerCase()));
    }
    if (ids.length) {
        clauses.push(`id IN (${ids.map(() => '?').join(',')})`);
        params.push(...ids);
    }
    if (!clauses.length) return 0;
    const [result] = await pool.query(`DELETE FROM users WHERE ${clauses.join(' OR ')}`, params);
    return result.affectedRows || 0;
}

function sanitize(user) {
    if (!user) return null;
    const { password, ...rest } = user;
    return rest;
}

module.exports = {
    findByEmail,
    findById,
    count,
    listAll,
    create,
    updateById,
    removeByEmailsOrIds,
    comparePassword,
    isBcryptHash,
    preparePasswordForStore,
    sanitize,
    normalizeUser
};
