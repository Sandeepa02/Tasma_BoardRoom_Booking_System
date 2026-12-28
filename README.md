<div align="center">

# 🏢 TASMA Boardroom Booking System

### A smarter, smoother way to reserve your next meeting space.

A responsive boardroom reservation portal for TASMA Group employees and administrators. Explore available rooms, manage reservations, and handle approvals from one easy-to-use interface.

<br />

![HTML5](https://img.shields.io/badge/HTML5-markup-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-styling-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111827)
![Responsive](https://img.shields.io/badge/Design-responsive-8B5CF6?style=for-the-badge)

</div>

---

## ✨ At a glance

| 👩‍💼 For employees | 🛡️ For administrators | 🎨 For everyone |
|:---|:---|:---|
| Find and book boardrooms | Review pending registrations | Responsive dashboard UI |
| Track and manage bookings | Monitor department quotas | Dark mode support |
| Download passes for confirmed reservations | Oversee reservations and accounts | Toasts and confirmation dialogs |

## 🚀 What you can do

### Employee experience
- Sign in or register for an account; new registrations require approval.
- Browse boardrooms and choose a date and hourly time slot.
- Confirm reservations and manage them from **My Bookings**.
- Download a PDF pass for a confirmed reservation.
- Update profile information.
- Access features according to department-based rules.

### Administrator controls
- Review and approve pending user registrations.
- Track department quotas and registered-user limits.
- Oversee user accounts and reservations.

### Thoughtful details
- 📱 Responsive layout for desktop and tablet
- 🌙 Dark mode
- 💾 Local storage for demo data
- 🔔 Toast notifications and modal confirmations

## 🧰 Built with

| Technology | Role |
|:---|:---|
| HTML5 and CSS3 | Structure and styling |
| Vanilla JavaScript | Application behavior |
| Node.js & Express | Backend API server |
| MongoDB & Mongoose | Cloud/local database & data modeling |
| Tailwind CSS | Utility-first styling |
| Font Awesome | Icons |
| jsPDF | PDF pass generation |
| QRCode.js | QR code support |

## 🏁 Get started

### 1. Configure MongoDB & Notifications
Open the `.env` file in the project root and configure your database and email credentials:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/boardroom_db?retryWrites=true&w=majority

# Administrator Notification Recipient
ADMIN_EMAIL=sandeepasuraj80@gmail.com

# Gmail SMTP Configuration for Nodemailer Notifications
EMAIL_SERVICE=gmail
EMAIL_USER=your_company_email@gmail.com
EMAIL_PASS=your_16_character_google_app_password
```

### 2. Start the Server
```bash
npm start
```
The server will start at **`http://localhost:5000`** and automatically:
- Connect to MongoDB Atlas
- Seed default accounts (`admin@tasmagroup.com`, `john@company.com`)
- Serve the booking portal and API

### 3. Publish on the office network / WAN

The production address for this deployment is **`http://124.43.199.74:5000`**
(`124.43.199.76:5000` is the alternate inbound static IP recorded for the Visit
Tracker). Three changes are needed:

1. **Listen on all interfaces** - set `HOST=0.0.0.0` and `PORT=5000` in `.env`;
   `backend/server.js` reads both values.
2. **Open Windows Firewall** - run an elevated PowerShell:
   ```powershell
   .\deploy\open-wan-firewall.ps1 -Port 5000
   ```
3. **Forward the router port** - `WAN TCP 5000 -> 192.168.1.26:5000` on the
   router that owns the public IP.

Install the app as the `TasmaBoardRoom` Windows service with:
```powershell
.\deploy\install-service.ps1 -OpenFirewall
```

Full runbook: [`deploy/README.md`](deploy/README.md). Direct HTTP is
unencrypted; see the security notes there before exposing real company data.

## 📁 Project structure

```text
Tasma_BoardRoom_Booking_System/
├── .env                  # MongoDB Atlas credentials & port
├── .env.example          # Environment template
├── package.json          # Node.js dependencies
├── frontend/             # Frontend client application
│   ├── index.html        # Application entry point
│   ├── assets/
│   │   └── images/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── api.js        # MongoDB backend synchronization bridge
│       ├── admin.js
│       ├── app.js
│       ├── auth.js
│       ├── booking.js
│       ├── calendar.js
│       ├── data.js
│       ├── main.js
│       ├── pass.js
│       ├── profile.js
│       ├── tailwind-config.js
│       └── ui.js
├── backend/
│   ├── server.js         # Express server & static host
│   ├── seed.js           # Initial database seeder
│   ├── create-admin.js   # Administrator setup script
│   ├── config/
│   │   ├── db.js         # MySQL connection
│   │   └── departments.js # Canonical department names & aliases
│   ├── models/
│   │   ├── User.js       # User schema
│   │   └── Booking.js    # Booking schema
│   └── routes/
│       ├── authRoutes.js    # Login & authentication
│       ├── userRoutes.js    # User management & approvals
│       └── bookingRoutes.js # Boardroom reservations
├── deploy/
│   ├── README.md            # Server / WAN deployment runbook
│   ├── install-service.ps1  # NSSM Windows service installer
│   └── open-wan-firewall.ps1 # Windows Firewall rule for TCP 5000
└── README.md
```

## 🗺️ What's inside

- **`frontend/index.html`** — application entry point
- **`frontend/css/styles.css`** — custom styles
- **`frontend/js/`** — authentication, booking, calendar, admin, profile, pass, and UI functionality
- **`frontend/assets/images/`** — image assets
- **`backend/`** — Express REST API, MongoDB models, and database integration

---

<div align="center">

Made with 💜 © Suraj Sandeepa | Pathum Liyanage - IT Department Tasma Group


</div>
