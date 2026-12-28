const User = require('./models/User');
const Booking = require('./models/Booking');

const seedData = async () => {
    try {
        // 1. Clean up legacy demo accounts if they were previously inserted
        const removedDemoUsers = await User.removeByEmailsOrIds({
            emails: ['john@company.com', 'sarah@company.com'],
            ids: ['USR-001', 'USR-002']
        });
        if (removedDemoUsers > 0) {
            console.log(`🧹 Removed ${removedDemoUsers} demo user account(s) from database`);
        }

        // 2. Clean up legacy demo bookings if previously inserted
        const removedDemoBookings = await Booking.removeByIdsOrTokens({
            ids: ['BK-1001'],
            tokens: ['BR-20260925-MB-A7F92K']
        });
        if (removedDemoBookings > 0) {
            console.log(`🧹 Removed ${removedDemoBookings} demo booking(s) from database`);
        }

        // 3. Ensure configured Administrator accounts exist in MySQL
        const rawAdminEmails = process.env.ADMIN_EMAIL || 'admin@tasmagroup.com';
        const adminEmails = rawAdminEmails.split(/[,;]/).map(e => e.trim().toLowerCase()).filter(Boolean);
        const adminPasswords = (process.env.ADMIN_PASSWORD || 'admin123').split(/[,;]/).map(p => p.trim());
        const adminNames = (process.env.ADMIN_NAME || 'System Administrator').split(/[,;]/).map(n => n.trim());
        const adminEmpIds = (process.env.ADMIN_EMP_ID || 'ADM-001').split(/[,;]/).map(id => id.trim());
        const adminDepts = (process.env.ADMIN_DEPT || 'IT Department').split(/[,;]/).map(d => d.trim());

        for (let i = 0; i < adminEmails.length; i++) {
            const email = adminEmails[i];
            const password = adminPasswords[i] || adminPasswords[0] || 'admin123';
            const fullName = adminNames[i] || adminNames[0] || 'System Administrator';
            const empId = adminEmpIds[i] || `ADM-00${i + 1}`;
            const department = adminDepts[i] || adminDepts[0] || 'IT Department';

            let admin = await User.findByEmail(email);
            if (!admin) {
                await User.create({
                    id: `USR-ADMIN-${i + 1}`,
                    email,
                    password,
                    fullName,
                    empId,
                    department,
                    role: 'admin',
                    status: 'approved'
                });
                console.log(`👤 Initialized Administrator account: ${email}`);
            } else {
                const updates = {};
                if (admin.role !== 'admin') updates.role = 'admin';
                if (admin.status !== 'approved') updates.status = 'approved';
                if (fullName && admin.fullName !== fullName) updates.fullName = fullName;
                if (empId && admin.empId !== empId) updates.empId = empId;
                if (department && admin.department !== department) updates.department = department;

                const isMatch = await User.comparePassword(password, admin.password);
                if (!isMatch) {
                    updates.password = password;
                }

                if (Object.keys(updates).length > 0) {
                    await User.updateById(admin.id, updates);
                    console.log(`👤 Synchronized Administrator account: ${email}`);
                } else {
                    console.log(`✅ Administrator verified in database: ${email}`);
                }
            }
        }
    } catch (err) {
        console.error('⚠️ Database seed initialization error:', err.message);
    }
};

module.exports = seedData;
