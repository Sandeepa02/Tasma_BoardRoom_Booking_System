-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 15, 2026 at 06:20 AM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 8.3.37

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `boardroom_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `bookings`
--

CREATE TABLE `bookings` (
  `id` varchar(50) NOT NULL,
  `token` varchar(100) NOT NULL,
  `userId` varchar(50) NOT NULL,
  `userName` varchar(255) NOT NULL,
  `empId` varchar(100) NOT NULL,
  `email` varchar(255) NOT NULL,
  `boardroom` varchar(255) NOT NULL,
  `date` varchar(20) NOT NULL,
  `startTime` varchar(20) NOT NULL,
  `endTime` varchar(20) NOT NULL,
  `slots` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`slots`)),
  `slotLabels` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`slotLabels`)),
  `timeLabel` varchar(255) DEFAULT NULL,
  `purpose` varchar(500) NOT NULL DEFAULT 'General Business Meeting',
  `status` enum('Confirmed','Cancelled') NOT NULL DEFAULT 'Confirmed',
  `fullDay` tinyint(1) NOT NULL DEFAULT 0,
  `bookingCreatedAt` varchar(30) DEFAULT NULL,
  `adminEmailStatus` enum('pending','sent','failed') NOT NULL DEFAULT 'pending',
  `userEmailStatus` enum('pending','sent','failed') NOT NULL DEFAULT 'pending',
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `updatedAt` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` varchar(50) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `fullName` varchar(255) NOT NULL,
  `empId` varchar(100) NOT NULL,
  `department` varchar(100) NOT NULL,
  `role` enum('employee','admin') NOT NULL DEFAULT 'employee',
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'approved',
  `createdAt` datetime NOT NULL DEFAULT current_timestamp(),
  `updatedAt` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `password`, `fullName`, `empId`, `department`, `role`, `status`, `createdAt`, `updatedAt`) VALUES
('USR-1796981813206', 'piumi@tasmagroup.com', '$2b$10$JrMbEfU1yzvWpZ.GlnXVKuO/4up2uOtIIVe.w2ysZsyIZnMabj/Ba', 'Ms.Piumika', '1', 'Admin Department', 'employee', 'approved', '2026-12-11 15:06:53', '2026-12-11 16:06:25'),
('USR-ADMIN-1', 'gps@tasmagroup.com', '$2b$10$o/CLsurMxfxnO5rDjiUmQ.NJXaWfTuSX5ytXpzMUbww5cB1/trfvq', 'System Administrator', 'ADM-001', 'IT Department', 'admin', 'approved', '2026-12-11 11:35:31', '2026-12-11 11:35:31'),
('USR-ADMIN-2', 'pasindu.m@tasmagroup.com', '$2b$10$WSffyJ7ObAT2i3Td8OXTAeAqkS01mzcgLTsg.QHooLID.sjFfB7c2', 'Pasindu', 'ADM-002', 'HR Department', 'admin', 'approved', '2026-12-11 11:35:31', '2026-12-11 16:17:09'),
('USR-EMP-002', 'ashani@tasmagroup.com', '$2b$10$L9riMNrFWPpfhBUhirZAKeXifRUx6.nafAWXJikvfhbyv4ngFlUgC', 'Ms. Ashani', '2', 'Admin Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-003', 'nishada@tasmagroup.com', '$2b$10$IEo2dMKlfaULMvz2R.xzDeGn.zSz7GZDyrhpSmuMSggkBNfesDYxq', 'Mr.Nishada', '3', 'Admin Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-004', 'madhawa@tasmagroup.com', '$2b$10$595jzvjAS40kJw3ODFBPVOTXhPhuK3d65q3/MuU8ejeEe9o/sapsa', 'Mr.Madhawa', '4', 'IT Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-005', 'uditha@tasmagroup.com', '$2b$10$RSer68QHNN3UU5YEQqY0.ObP71/v9nB4zTZ3d4/Mc3xo2RBXAeTgO', 'Mr.Uditha', '5', 'IT Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-007', 'warnakula@tasmagroup.com', '$2b$10$uJhm4DcgNPPmy/ifNlt4y.QjYsdTnysz0VTDWi8Kgohqh12Lt1Tny', 'Mr.Warnakula', '7', 'Co-operate', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-008', 'nilana@tasmagroup.com', '$2b$10$oi5eINwk02FRgZ7CCDFlYuEkL97rc847oPcLg7DARWM.POCRWVsCe', 'Ms. Nilana', '8', 'Co-operate', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-009', 'savini@tasmagroup.com', '$2b$10$YK5jyokjELyWX3Get/hCvuCZdLtxljFmDvFSe5SdZfc2XFkyWZ4um', 'Ms.Savini', '9', 'Marketing Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-010', 'mkt@tasmagroup.com', '$2b$10$cEPfy4yOjJdjF2qNiioImOQyEM3u9aLRioykfgSGtETKQxwQyREAi', 'Ms.Lakshani', '10', 'Marketing Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-011', 'lakshan@tasmagroup.com', '$2b$10$mVZLcRzKhtk0TeBv4IRtDO/2CrFrfZbS0Mg4kY7pL539Va7.jXZKW', 'Mr.Lahiru', '11', 'Credit Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-012', 'recoveries@tasmagroup.com', '$2b$10$0./EySRWKAp6Obpi950En.mAkgkCzu7gFAg.9jNOTUPB0FuCwR14G', 'Ms.Nipuni', '12', 'Credit Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-013', 'apsara@tasmagroup.com', '$2b$10$BWPODNUXL2rD4b.mNDtWWeFvCcQdAWWBLiXMatZmqrxI1pPhZ4lqy', 'Ms.Apsara', '13', 'HR Department', 'employee', 'approved', '2026-12-11 16:06:25', '2026-12-11 16:06:25'),
('USR-EMP-014', 'hr.tr@tasmagroup.com', '$2b$10$nrGw84udHC033vSHsKE6EOP0ek8p3RXL9r9C2kBugnaWu7aNmQ9va', 'Mr.Vihaga', '14', 'HR Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-016', 'anuruddha@tasmagroup.com', '$2b$10$U8L8V4zB2GtsH1Gul3NKfOCf3MIzSWsomlWktxXR.x.CYHYqr9BrO', 'Mr.Anuruddha', '16', 'Operations Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-017', 'dilsara@tasmagroup.com', '$2b$10$cSfrAdzEIrn/8Y/8WcFgc./DpDvJ13r2Ch6vge/CyNNSrOe9P9NRi', 'Mr.Dilsara', '17', 'Operations Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-018', 'amith@tasmagroup.com', '$2b$10$aNFZPjc98Rl4b5UTYnhT0..iSzuF4R9TQMNkg3DtGRYzlRGDdHOJm', 'Mr.Amith', '18', 'Finance Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-019', 'wathsala@tasmagroup.com', '$2b$10$85h3zJTDLQNH5e/XChBN4.W59XFmxfkvbubJMjLql.auA9FS21zg.', 'Ms.Wathsala', '19', 'Finance Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-020', 'prabath@tasmagroup.com', '$2b$10$R50m4MWUI5XIk5nBYN/F4etikLHXTOisDm3gcnMy8hjnte2FzU5YK', 'Mr.Hemantha', '20', 'Finance Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-021', 'dhanushki@tasmagroup.com', '$2b$10$xUp7pMUvbAp1N6LQ9J7v7e0F0H2XZbC/Tf.5zre6SYGhM76/KiyYu', 'Ms.Dhanushiki', '21', 'Procurement Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-022', 'purchasing@mp.tasmagroup.com', '$2b$10$IPbuRCeyu57tvf.vvAGZf.O4rTjE.ZZ1SGwG23mxlsgcCRXtn.2Bm', 'Ms.Nimsha', '22', 'Procurement Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-023', 'shalaka@tasmagroup.com', '$2b$10$JXPWDEfA0DfYxuCGqmc6JukkLhAzQGL/sltHGJiPLoxHCPbMIiD2O', 'Mr.Shalaka', '23', 'Global Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-024', 'dulaksha@tasmagroup.com', '$2b$10$YtBCzx7OqQ2V2EHUvyh0a.VlBn8Lxf6zwU6Wsucq4ue7VNYl5YlHG', 'Mr.Dulaksha', '24', 'Global Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-025', 'romania@tasmajobs.com', '$2b$10$GaloK7SgcQsO.3tn4l3hveIUO86mVVvGGA0DILaz7odkEMPaZNjHa', 'Ms.Gimhani', '25', 'Global Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-026', 'mewan@audit.tasmagroup.com', '$2b$10$Yb8q/73Shev0AKHwYDcejeJyOiPSGXvkW92uke5p3dDAFa6MsH5fq', 'Mr.Mewan', '26', 'Audit Department', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-027', 'asanka@tasmagroup.com', '$2b$10$PrdpsUATjROGy/UYxNVtDuAHC6CCURZm6BCt99wsLgCYcSwlsE8X2', 'Mr.Asanka', '27', 'Temporary Poll', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26'),
('USR-EMP-028', 'transport@tasmagroup.com', '$2b$10$M93zROsNjSVE799Uvu4XGOYtRjfFlHM2HDF0BApd18abqSXLsSJxe', 'Mr.Gayan', '28', 'Temporary Poll', 'employee', 'approved', '2026-12-11 16:06:26', '2026-12-11 16:06:26');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `bookings`
--
ALTER TABLE `bookings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token` (`token`),
  ADD KEY `idx_bookings_date_room_status` (`date`,`boardroom`,`status`),
  ADD KEY `idx_bookings_userId` (`userId`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
