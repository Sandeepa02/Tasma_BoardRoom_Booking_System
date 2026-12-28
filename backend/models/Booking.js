const { pool } = require('../config/db');

function parseJsonArray(value) {
    if (Array.isArray(value)) return value;
    if (value == null || value === '') return [];
    if (typeof value === 'object') return value; // mysql2 may return JSON columns as objects/arrays
    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
        return [];
    }
}

function normalizeBooking(row) {
    if (!row) return null;
    return {
        ...row,
        slots: parseJsonArray(row.slots),
        slotLabels: parseJsonArray(row.slotLabels),
        fullDay: !!row.fullDay
    };
}

async function listAll() {
    const [rows] = await pool.query('SELECT * FROM bookings ORDER BY createdAt DESC');
    return rows.map(normalizeBooking);
}

async function findConflicts({ date, boardroom }) {
    const [rows] = await pool.query(
        `SELECT * FROM bookings WHERE date = ? AND boardroom = ? AND status = 'Confirmed'`,
        [date, boardroom]
    );
    return rows.map(normalizeBooking);
}

async function findById(id) {
    const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ? LIMIT 1', [id]);
    return normalizeBooking(rows[0] || null);
}

async function create(booking) {
    const id = booking.id || ('BK-' + Date.now());
    const token = booking.token;
    const userId = booking.userId;
    const userName = booking.userName;
    const empId = booking.empId;
    const email = booking.email;
    const boardroom = booking.boardroom;
    const date = booking.date;
    const startTime = booking.startTime;
    const endTime = booking.endTime;
    const slots = JSON.stringify(Array.isArray(booking.slots) ? booking.slots : []);
    const slotLabels = JSON.stringify(Array.isArray(booking.slotLabels) ? booking.slotLabels : []);
    const timeLabel = booking.timeLabel || null;
    const purpose = booking.purpose || 'General Business Meeting';
    const status = booking.status || 'Confirmed';
    const fullDay = booking.fullDay ? 1 : 0;
    const bookingCreatedAt = booking.bookingCreatedAt || null;
    const adminEmailStatus = booking.adminEmailStatus || 'pending';
    const userEmailStatus = booking.userEmailStatus || 'pending';

    await pool.query(
        `INSERT INTO bookings
        (id, token, userId, userName, empId, email, boardroom, date, startTime, endTime, slots, slotLabels, timeLabel, purpose, status, fullDay, bookingCreatedAt, adminEmailStatus, userEmailStatus)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [id, token, userId, userName, empId, email, boardroom, date, startTime, endTime, slots, slotLabels, timeLabel, purpose, status, fullDay, bookingCreatedAt, adminEmailStatus, userEmailStatus]
    );

    return findById(id);
}

async function updateEmailStatuses(id, { adminEmailStatus, userEmailStatus }) {
    const fields = [];
    const params = [];
    if (adminEmailStatus !== undefined) { fields.push('adminEmailStatus = ?'); params.push(adminEmailStatus); }
    if (userEmailStatus !== undefined) { fields.push('userEmailStatus = ?'); params.push(userEmailStatus); }
    if (!fields.length) return findById(id);
    params.push(id);
    await pool.query(`UPDATE bookings SET ${fields.join(', ')} WHERE id = ?`, params);
    return findById(id);
}

async function cancelById(id) {
    const booking = await findById(id);
    if (!booking) return null;
    await pool.query(`UPDATE bookings SET status = 'Cancelled' WHERE id = ?`, [id]);
    return findById(id);
}

async function removeByIdsOrTokens({ ids = [], tokens = [] } = {}) {
    const clauses = [];
    const params = [];
    if (ids.length) {
        clauses.push(`id IN (${ids.map(() => '?').join(',')})`);
        params.push(...ids);
    }
    if (tokens.length) {
        clauses.push(`token IN (${tokens.map(() => '?').join(',')})`);
        params.push(...tokens);
    }
    if (!clauses.length) return 0;
    const [result] = await pool.query(`DELETE FROM bookings WHERE ${clauses.join(' OR ')}`, params);
    return result.affectedRows || 0;
}

module.exports = {
    listAll,
    findConflicts,
    findById,
    create,
    updateEmailStatuses,
    cancelById,
    removeByIdsOrTokens,
    normalizeBooking
};
