const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const User = require('../models/User');
const { dispatchBookingEmails, sendBookingCancellationNotification } = require('../config/email');

function extractSlotKeys(item) {
    if (!item) return [];
    if (item.fullDay) return ['ALL'];
    if (Array.isArray(item.slots) && item.slots.length > 0) {
        return item.slots.map(s => {
            if (typeof s === 'object' && s.start) return s.start;
            return s.toString().split('–')[0].split('-')[0].trim();
        });
    }
    if (item.startTime) {
        return [item.startTime.trim()];
    }
    return [];
}

// GET /api/bookings - get all bookings
router.get('/', async (req, res) => {
    try {
        const bookings = await Booking.listAll();
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/bookings - create a new booking
router.post('/', async (req, res) => {
    try {
        const {
            token,
            userId,
            userName,
            empId,
            email,
            boardroom,
            date,
            startTime,
            endTime,
            purpose,
            fullDay,
            slots,
            slotLabels,
            timeLabel,
            bookingCreatedAt
        } = req.body;

        if (!token || !userId || !boardroom || !date || !startTime || !endTime || !purpose || !purpose.trim()) {
            return res.status(400).json({ error: 'All fields including meeting purpose are required.' });
        }

        // Check for double bookings on the same date and boardroom
        const conflicts = await Booking.findConflicts({ date, boardroom });

        const reqSlotKeys = extractSlotKeys(req.body);
        const hasConflict = conflicts.some(b => {
            if (fullDay || b.fullDay) return true;
            const existingKeys = extractSlotKeys(b);
            return reqSlotKeys.some(key => existingKeys.includes(key));
        });

        if (hasConflict) {
            return res.status(409).json({ error: 'One or more selected slots are already booked! Please select another time.' });
        }

        // Retrieve authenticated employee profile from DB User table
        let employee = null;
        if (userId) {
            employee = await User.findById(userId);
        }
        if (!employee && email) {
            employee = await User.findByEmail(email);
        }

        // Use registered employee information from DB profile, falling back safely if needed
        const registeredEmail = employee ? employee.email : (email || '').trim();
        const employeeFullName = employee ? employee.fullName : (userName || 'Employee');
        const employeeEmpId = employee ? employee.empId : (empId || 'N/A');
        const employeeDept = employee ? employee.department : 'General';
        const meetingPurpose = (purpose && purpose.trim()) || 'General Business Meeting';

        // Construct booking record
        const newBooking = await Booking.create({
            id: req.body.id || ('BK-' + Date.now()),
            token,
            userId: employee ? employee.id : userId,
            userName: employeeFullName,
            empId: employeeEmpId,
            email: registeredEmail,
            boardroom,
            date,
            startTime,
            endTime,
            slots: Array.isArray(slots) && slots.length > 0 ? slots : [startTime],
            slotLabels: Array.isArray(slotLabels) ? slotLabels : [],
            timeLabel: timeLabel || (fullDay ? 'Full Day A– 08:00 AM – 06:00 PM' : `${startTime} - ${endTime}`),
            purpose: meetingPurpose,
            fullDay: !!fullDay,
            bookingCreatedAt: bookingCreatedAt || new Date().toISOString().replace('T', ' ').substring(0, 16),
            status: 'Confirmed',
            adminEmailStatus: 'pending',
            userEmailStatus: 'pending'
        });

        // Respond immediately to frontend so booking is confirmed without delay
        res.status(201).json(newBooking);

        // Asynchronously dispatch email notifications (Admin & Employee)
        const employeeInfo = {
            id: employee ? employee.id : userId,
            fullName: employeeFullName,
            email: registeredEmail,
            empId: employeeEmpId,
            department: employeeDept
        };

        dispatchBookingEmails(newBooking, employeeInfo)
            .then(async (statuses) => {
                try {
                    await Booking.updateEmailStatuses(newBooking.id, {
                        adminEmailStatus: statuses.adminEmailStatus,
                        userEmailStatus: statuses.userEmailStatus
                    });
                } catch (updateErr) {
                    console.error('Failed to update email delivery statuses in booking:', updateErr.message);
                }
            })
            .catch((dispatchErr) => {
                console.error('⚠️ [Email Service] Background dispatch error:', dispatchErr.message);
            });

    } catch (err) {
        if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'A booking with this token/id already exists. Please try again.' });
        }
        res.status(500).json({ error: err.message });
    }
});

// PATCH /api/bookings/:id/cancel - cancel a booking
router.patch('/:id/cancel', async (req, res) => {
    try {
        const { id } = req.params;
        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({ error: 'Booking not found.' });
        }

        if (booking.status === 'Cancelled') {
            return res.json({ message: 'Booking is already cancelled', booking });
        }

        // Resolve the booking owner for the cancellation notification
        let employee = null;
        if (booking.userId) {
            employee = await User.findById(booking.userId);
        }
        if (!employee && booking.email) {
            employee = await User.findByEmail(booking.email);
        }
        const employeeInfo = {
            id: employee ? employee.id : booking.userId,
            fullName: employee ? employee.fullName : booking.userName,
            email: employee ? employee.email : booking.email,
            empId: employee ? employee.empId : booking.empId,
            department: employee ? employee.department : 'N/A'
        };

        const updated = await Booking.cancelById(id);
        res.json({ message: 'Booking cancelled successfully', booking: updated });

        // Asynchronously notify every approved user in the system plus the booking owner
        (async () => {
            const users = await User.listAll();
            const recipients = Array.from(new Set([
                employeeInfo.email,
                ...users
                    .filter(u => u.status === 'approved')
                    .map(u => u.email)
            ].map(e => (e || '').trim().toLowerCase()).filter(Boolean)));

            await sendBookingCancellationNotification(updated, employeeInfo, recipients);
        })().catch((dispatchErr) => {
            console.error('⚠️ [Email Service] Cancellation dispatch error:', dispatchErr.message);
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
