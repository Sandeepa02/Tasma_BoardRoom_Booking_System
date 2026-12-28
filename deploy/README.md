# Boardroom Booking - production deployment (Windows Server)

This folder mirrors the operational setup used for the TASMA Visit Tracker: the
Node.js app listens on all interfaces, Windows Firewall allows the public port,
and the office router forwards that port to this server.

Target host: Windows Server 2012 R2, 64-bit, on the office LAN.

---

## 0. Deployment details

| Item | Value |
|---|---|
| Project path | `G:\Projects\Board-Room-Booking-System` |
| App URL (LAN) | `http://192.168.1.26:5000` |
| App URL (WAN) | `http://124.43.199.74:5000` |
| Alternate inbound static IP | `http://124.43.199.76:5000` |
| Server IP / gateway | `192.168.1.26` / `192.168.1.8` |
| Listener | `0.0.0.0:5000` (Node.js/Express) |
| Windows service | `TasmaBoardRoom` (NSSM, Automatic, restarts on failure) |
| Database | XAMPP MariaDB/MySQL, Windows service `mysql`, Automatic |
| Firewall rule | `TASMA Boardroom Booking (TCP 5000)`, inbound allow, any profile |
| Service logs | `G:\Projects\Board-Room-Booking-System\logs\service-*.log` |
| Public health check | `http://124.43.199.74:5000/api/health` |

Notes:

- `124.43.199.74` is the public address supplied for this deployment.
  VisitTracker's runbook records `124.43.199.74` as the office **outbound**
  address and `124.43.199.76` as the address that actually worked **inbound**.
  Test both after the router forward is added and keep the working one in
  `PUBLIC_URL`. The app itself accepts requests on either address.
- Access is **plain HTTP**, so login credentials and booking data travel
  unencrypted. Before wide internet use, put HTTPS in front of the app (IIS,
  Caddy, nginx, or a VPN) and keep port 5000 blocked from the WAN.
- The host currently has no `node.exe` on `PATH` and the Windows service is not
  installed yet. Complete sections 2-6 below on the server.

---

## 1. What gets installed

| Component | Where | Notes |
|---|---|---|
| Node.js LTS x64 | `C:\Program Files\nodejs` | Runtime for the Express server |
| NSSM 2.24 | `C:\Tools\nssm\nssm.exe` | Runs Node as a Windows service |
| Boardroom Booking | `G:\Projects\Board-Room-Booking-System` | Project and dependencies |
| XAMPP MySQL/MariaDB | Existing install | Database `boardroom_db`, service `mysql` |
| IIS/HTTPS (recommended) | Windows feature | Optional reverse proxy on 443 |

Node.js 18.20.x is the last release line that supports Windows Server 2012 R2.
Express 5 requires Node 18 or newer, so use **Node 18.20.8 x64** on this host
(<https://nodejs.org/dist/v18.20.8/node-v18.20.8-x64.msi>). Newer LTS installers
(Node 20/22/24) require Windows 10/Server 2016 or newer and will not run here.

---

## 2. Install Node.js and dependencies

Open **PowerShell as Administrator** on the server.

```powershell
# 1. Install Node.js 18.20.8 x64 (installer downloaded beforehand)
msiexec /i C:\Temp\node-v18.20.8-x64.msi /qn

# 2. Install production dependencies
cd G:\Projects\Board-Room-Booking-System
npm ci --omit=dev
```

Verify:

```powershell
node --version
npm --version
```

---

## 3. Configure `.env`

The server reads `.env` from the project root. Start from
`deploy\.env.production.example` and replace every placeholder, or keep the
existing file and confirm these values:

```ini
HOST=0.0.0.0
PORT=5000
PUBLIC_URL=http://124.43.199.74:5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=boardroom_db
```

Keep the real SMTP and administrator values already present in `.env`. The file
is excluded from Git by `.gitignore`; do not commit it.

Protect the file after editing:

```powershell
icacls G:\Projects\Board-Room-Booking-System\.env /inheritance:r
icacls G:\Projects\Board-Room-Booking-System\.env /grant "Administrators:F" "SYSTEM:R"
```

If the service runs under a dedicated account, grant that account read access
instead of `SYSTEM`.

---

## 4. First run and smoke test

```powershell
cd G:\Projects\Board-Room-Booking-System
npm start
```

Open `http://127.0.0.1:5000/api/health` - expected:

```json
{"status":"ok","database":"ok","time":"..."}
```

Also open `http://192.168.1.26:5000` from another PC on the office LAN, sign in,
and create one test booking. Stop the console with `Ctrl+C` before installing
the service.

---

## 5. Install the Windows service

Download NSSM 2.24 from <https://nssm.cc/download>, extract the 64-bit
`nssm.exe`, and copy it to `C:\Tools\nssm\nssm.exe`.

```powershell
cd G:\Projects\Board-Room-Booking-System
.\deploy\install-service.ps1 `
    -ProjectPath "G:\Projects\Board-Room-Booking-System" `
    -OpenFirewall
```

The script:

- installs `TasmaBoardRoom` running `node backend\server.js`;
- sets the working directory and `HOST` / `PORT` / `NODE_ENV`;
- writes stdout/stderr to `logs\service-*.log` with 10 MB rotation;
- restarts automatically after a crash;
- opens the TCP 5000 firewall rule when `-OpenFirewall` is used;
- starts the service and prints its status.

Useful commands:

```powershell
Get-Service TasmaBoardRoom
Restart-Service TasmaBoardRoom
Get-Content G:\Projects\Board-Room-Booking-System\logs\service-err.log -Tail 50 -Wait
```

If the service runs under a dedicated account, pass
`-ServiceAccount ".\svc_boardroom"`. Grant that account **Modify** on `logs` and
**Read & execute** on the project, and give it the **Log on as a service** right
(`secpol.msc` -> Local Policies -> User Rights Assignment).

---

## 6. Open the WAN path

Three separate changes are required. Windows and the app cannot make the router
change for you.

### 6.1 Bind the app to all interfaces

Already set in `.env`:

```ini
HOST=0.0.0.0
PORT=5000
PUBLIC_URL=http://124.43.199.74:5000
```

`server.js` reads `HOST` and `PORT`. Using `0.0.0.0` makes the listener reachable
from the LAN and from the router's port forward. Restart the service after
changing `.env`.

### 6.2 Open Windows Firewall on the host

From an elevated PowerShell:

```powershell
cd G:\Projects\Board-Room-Booking-System
.\deploy\open-wan-firewall.ps1 -Port 5000
```

To allow only the office subnet instead of the whole internet:

```powershell
.\deploy\open-wan-firewall.ps1 -Port 5000 -RemoteAddress "192.168.1.0/24"
```

Remove the rule if WAN access is withdrawn:

```powershell
.\deploy\open-wan-firewall.ps1 -Port 5000 -Remove
```

### 6.3 Forward the public port on the router/firewall

```
WAN TCP 5000  ->  192.168.1.26:5000
```

This is the step the network administrator must add on the router that owns the
static public IP. Use the same WAN address and port in the request:

| Public IP | Public port | Protocol | Internal IP | Internal port |
|---|---|---|---|---|
| `124.43.199.74` | `5000` | TCP | `192.168.1.26` | `5000` |

If inbound traffic does not arrive on `.74`, add the same forward for
`124.43.199.76` or confirm with the ISP which address is routed to the office
router.

### 6.4 Verify from outside the office

Use a mobile connection, not the office Wi-Fi:

```
http://124.43.199.74:5000/api/health
```

Expected:

```json
{"status":"ok","database":"ok","time":"..."}
```

A timeout usually means the router forward is missing, the public IP is not the
one assigned to that router, Windows Firewall is blocking the port, or the ISP
blocks inbound port 5000.

---

## 7. HTTPS (recommended before real company data)

Direct HTTP exposes passwords and cookies. The cleanest option is a reverse
proxy on 443:

1. Put IIS, Caddy, or nginx on the server and bind the company certificate.
2. Proxy `https://boardroom.tasmagroup.com/` to `http://127.0.0.1:5000/`.
3. Change `.env` to `HOST=127.0.0.1` and restart `TasmaBoardRoom`.
4. Remove the WAN firewall rule for port 5000 and forward WAN TCP 443 instead.
5. Keep `PUBLIC_URL=https://boardroom.tasmagroup.com`.

Do not expose port 3306 (MySQL) or the XAMPP dashboard to the WAN.

---

## 8. Security checklist before go-live

- [ ] `HOST=0.0.0.0`, `PORT=5000`, and the service is running.
- [ ] Windows Firewall allows TCP 5000 (ideally only from known source ranges).
- [ ] Router forwards WAN TCP 5000 to `192.168.1.26:5000`.
- [ ] `/api/health` works from a mobile connection.
- [ ] MySQL root has a strong password (or the app uses a limited DB account).
- [ ] Port 3306 is not forwarded and XAMPP is not exposed.
- [ ] `.env` is not readable by standard users and is not in Git.
- [ ] HTTPS is enabled, or the HTTP risk is formally accepted.
- [ ] Daily database backups are configured and one restore has been tested.

> **Risk note:** the current API has no session/token layer for several
> endpoints. Publishing it directly on the internet means anyone who reaches
> port 5000 can call those endpoints. Prefer VPN or HTTPS plus network
> restrictions, and plan authentication hardening before broad exposure.

---

## 9. Troubleshooting

| Symptom | Check |
|---|---|
| Service starts then stops | `logs\service-err.log`; usually `.env`, MySQL, or Node path |
| `EADDRINUSE` | Another process already listens on 5000; run `Get-NetTCPConnection -LocalPort 5000` |
| `ECONNREFUSED` to MySQL | XAMPP MySQL service `mysql` is running and `DB_*` values are correct |
| LAN works, WAN times out | Router NAT forward, public IP, ISP inbound block, firewall rule |
| WAN reaches the router but not the app | `Get-NetFirewallRule "TASMA Boardroom Booking (TCP 5000)"` and listener address |
| Emails not sent | SMTP values in `.env`; `npm run test:email` |
| Health check returns 500 | MySQL down or `boardroom_db` missing; check `service-err.log` |
