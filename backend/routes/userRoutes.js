const express = require('express');
const router = express.Router();
const User = require('../models/User');

// GET /api/users - list all users (excluding sensitive password field)
router.get('/', async (req, res) => {
    try {
        const users = await User.listAll();
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/users - create new user (e.g. from Admin portal or register)
router.post('/', async (req, res) => {
    try {
        const { fullName, empId, email, password, department, role, status } = req.body;

        if (!fullName || !empId || !email || !password || !department) {
            return res.status(400).json({ error: 'All fields are required.' });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existing = await User.findByEmail(normalizedEmail);
        if (existing) {
            return res.status(400).json({ error: 'Email address is already registered.' });
        }

        // Check department quota for employees (max 3 approved members per department)
        if (role !== 'admin') {
            const approvedInDept = await User.count({
                department,
                role: 'employee',
                status: 'approved'
            });

            if (status === 'approved' && approvedInDept >= 3) {
                return res.status(400).json({
                    error: `Department '${department}' has reached maximum 3 members.`
                });
            }
        }

        const newUser = await User.create({
            id: 'USR-' + Date.now(),
            fullName: fullName.trim(),
            empId: empId.trim(),
            email: normalizedEmail,
            password,
            department,
            role: role || 'employee',
            status: status || 'approved'
        });

        res.status(201).json(User.sanitize(newUser));
    } catch (err) {
        // Handle duplicate email race condition
        if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Email address is already registered.' });
        }
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/users/:id/status - approve or reject user
router.patch('/:id/status', async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['approved', 'rejected', 'pending'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status value.' });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        if (status === 'approved') {
            const count = await User.count({
                department: user.department,
                status: 'approved',
                idNe: id
            });
            if (count >= 3) {
                return res.status(400).json({
                    error: `Cannot approve. ${user.department} has already reached maximum of 3 members.`
                });
            }
        }

        const updated = await User.updateById(id, { status });
        res.json({ message: `User status updated to ${status}`, user: User.sanitize(updated) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/users/:id - update profile
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, email, department, password } = req.body;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const updates = {};
        if (fullName) updates.fullName = fullName.trim();
        if (email) updates.email = email.trim().toLowerCase();
        if (department) updates.department = department;
        if (password) updates.password = password;

        const updated = await User.updateById(id, updates);
        res.json({ message: 'Profile updated successfully', user: User.sanitize(updated) });
    } catch (err) {
        if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: 'Email address is already registered.' });
        }
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
