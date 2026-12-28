const express = require('express');
const router = express.Router();
const User = require('../models/User');

// POST /api/auth/login
router.post('/login', async (req, res) => {
    try {
        const { email, password, role } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required.' });
        }

        const user = await User.findByEmail(email);
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        const isMatch = await User.comparePassword(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password.' });
        }

        // If accessing via the Admin Portal tab, require administrator privileges
        if (role === 'admin' && user.role !== 'admin') {
            return res.status(403).json({ error: 'Access denied. Administrator privileges required.' });
        }

        // Auto-upgrade legacy plaintext password to bcrypt hash on successful login
        if (!User.isBcryptHash(user.password)) {
            await User.updateById(user.id, { password });
        }

        if (user.status === 'pending') {
            return res.status(403).json({ error: 'Account pending admin approval. Please contact system admin.' });
        }

        if (user.status === 'rejected') {
            return res.status(403).json({ error: 'Account registration request was rejected by admin.' });
        }

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                empId: user.empId,
                department: user.department,
                role: user.role,
                status: user.status
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/auth/status - check system status & whether admin exists
router.get('/status', async (req, res) => {
    try {
        const adminCount = await User.count({ role: 'admin' });
        const userCount = await User.count();
        res.json({
            hasAdmin: adminCount > 0,
            adminCount,
            userCount
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/auth/setup-admin - create first admin if none exists
router.post('/setup-admin', async (req, res) => {
    try {
        const { email, password, fullName, empId, department, secret } = req.body;

        const adminCount = await User.count({ role: 'admin' });
        const configuredSecret = process.env.ADMIN_SETUP_SECRET;

        // If admin already exists, require the configured secret key
        if (adminCount > 0 && (!configuredSecret || secret !== configuredSecret)) {
            return res.status(403).json({
                error: 'Administrator already exists. Use the Admin portal or CLI to manage users.'
            });
        }

        if (!email || !password || !fullName) {
            return res.status(400).json({ error: 'Email, password, and full name are required.' });
        }

        const normalizedEmail = email.trim().toLowerCase();
        let adminUser = await User.findByEmail(normalizedEmail);

        if (adminUser) {
            adminUser = await User.updateById(adminUser.id, {
                password,
                role: 'admin',
                status: 'approved',
                fullName: fullName ? fullName.trim() : adminUser.fullName,
                empId: empId ? empId.trim() : adminUser.empId,
                department: department || adminUser.department
            });
        } else {
            adminUser = await User.create({
                id: 'USR-ADMIN-' + Date.now(),
                email: normalizedEmail,
                password,
                fullName: fullName.trim(),
                empId: (empId || 'ADM-001').trim(),
                department: department || 'IT Department',
                role: 'admin',
                status: 'approved'
            });
        }

        res.status(201).json({
            message: 'Administrator account configured successfully',
            user: {
                id: adminUser.id,
                email: adminUser.email,
                fullName: adminUser.fullName,
                role: adminUser.role
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
