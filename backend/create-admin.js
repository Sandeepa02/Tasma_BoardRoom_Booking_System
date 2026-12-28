require('dotenv').config();
const readline = require('readline');
const { initDB, pool } = require('./config/db');
const User = require('./models/User');

function ask(rl, query, defaultValue) {
    return new Promise(resolve => {
        const prompt = defaultValue ? `${query} [${defaultValue}]: ` : `${query}: `;
        rl.question(prompt, answer => {
            resolve(answer.trim() || defaultValue || '');
        });
    });
}

async function main() {
    console.log('==============================================');
    console.log('🛠️  TASMA Boardroom - Administrator Setup CLI');
    console.log('==============================================\n');

    await initDB();

    const args = process.argv.slice(2);
    let email, password, fullName, empId, department;

    if (args.length >= 2) {
        // Provided via command line arguments
        email = args[0];
        password = args[1];
        fullName = args[2] || 'System Administrator';
        empId = args[3] || 'ADM-' + Math.floor(100 + Math.random() * 900);
        department = args[4] || 'IT Department';
    } else {
        // Interactive prompt
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        const defaultAdminEmail = (process.env.ADMIN_EMAIL || 'admin@tasmagroup.com').split(/[,;]/)[0].trim();
        const defaultAdminPassword = (process.env.ADMIN_PASSWORD || 'admin123').split(/[,;]/)[0].trim();
        const defaultAdminName = (process.env.ADMIN_NAME || 'System Administrator').split(/[,;]/)[0].trim();
        const defaultAdminEmpId = (process.env.ADMIN_EMP_ID || 'ADM-001').split(/[,;]/)[0].trim();
        const defaultAdminDept = (process.env.ADMIN_DEPT || 'IT Department').split(/[,;]/)[0].trim();

        email = await ask(rl, 'Admin Email', defaultAdminEmail);
        password = await ask(rl, 'Admin Password', defaultAdminPassword);
        fullName = await ask(rl, 'Admin Full Name', defaultAdminName);
        empId = await ask(rl, 'Employee ID', defaultAdminEmpId);
        department = await ask(rl, 'Department', defaultAdminDept);

        rl.close();
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
        console.error('❌ Error: Email and password are required.');
        process.exit(1);
    }

    try {
        let admin = await User.findByEmail(normalizedEmail);

        if (admin) {
            admin = await User.updateById(admin.id, {
                password,
                fullName,
                empId,
                department,
                role: 'admin',
                status: 'approved'
            });
            console.log(`\n✅ Updated existing Admin account: ${normalizedEmail}`);
        } else {
            admin = await User.create({
                id: 'USR-ADMIN-' + Date.now(),
                email: normalizedEmail,
                password,
                fullName,
                empId,
                department,
                role: 'admin',
                status: 'approved'
            });
            console.log(`\n✅ Created new Administrator account: ${normalizedEmail}`);
        }

        console.log('----------------------------------------------');
        console.log(`👤 Name:       ${admin.fullName}`);
        console.log(`📧 Email:      ${admin.email}`);
        console.log(`🆔 Emp ID:     ${admin.empId}`);
        console.log(`🏢 Department: ${admin.department}`);
        console.log(`🔑 Role:       ${admin.role}`);
        console.log(`✔ Status:      ${admin.status}`);
        console.log('----------------------------------------------');
        console.log('You can now log in using the Admin Portal on the website.\n');
    } catch (err) {
        console.error('❌ Failed to create/update administrator:', err.message);
    } finally {
        await pool.end();
        process.exit(0);
    }
}

main();
