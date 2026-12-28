const mysql = require('mysql2/promise');

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'boardroom_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

const pool = mysql.createPool(dbConfig);

const initDB = async () => {
    // Ensure the database exists, then create tables.
    const { database, ...serverConfig } = dbConfig;
    const serverConn = await mysql.createConnection(serverConfig);
    try {
        await serverConn.query(
            `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
        );
    } finally {
        await serverConn.end();
    }

    await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
            id VARCHAR(50) PRIMARY KEY,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            fullName VARCHAR(255) NOT NULL,
            empId VARCHAR(100) NOT NULL,
            department VARCHAR(100) NOT NULL,
            role ENUM('employee', 'admin') NOT NULL DEFAULT 'employee',
            status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
            createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
        CREATE TABLE IF NOT EXISTS bookings (
            id VARCHAR(50) PRIMARY KEY,
            token VARCHAR(100) NOT NULL UNIQUE,
            userId VARCHAR(50) NOT NULL,
            userName VARCHAR(255) NOT NULL,
            empId VARCHAR(100) NOT NULL,
            email VARCHAR(255) NOT NULL,
            boardroom VARCHAR(255) NOT NULL,
            date VARCHAR(20) NOT NULL,
            startTime VARCHAR(20) NOT NULL,
            endTime VARCHAR(20) NOT NULL,
            slots JSON NULL,
            slotLabels JSON NULL,
            timeLabel VARCHAR(255) NULL,
            purpose VARCHAR(500) NOT NULL DEFAULT 'General Business Meeting',
            status ENUM('Confirmed', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
            fullDay TINYINT(1) NOT NULL DEFAULT 0,
            bookingCreatedAt VARCHAR(30) NULL,
            adminEmailStatus ENUM('pending', 'sent', 'failed') NOT NULL DEFAULT 'pending',
            userEmailStatus ENUM('pending', 'sent', 'failed') NOT NULL DEFAULT 'pending',
            createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_bookings_date_room_status (date, boardroom, status),
            INDEX idx_bookings_userId (userId)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const conn = await pool.getConnection();
    try {
        const [rows] = await conn.query('SELECT DATABASE() AS db, @@hostname AS host');
        const info = rows[0] || {};
        console.log(`✅ MySQL Connected: ${info.host || dbConfig.host}/${info.db || dbConfig.database}`);
    } finally {
        conn.release();
    }
};

module.exports = { pool, initDB };
