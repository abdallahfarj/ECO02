# Airport Maintenance System

نظام صيانة مطار الملك الحسين الدولي - Centralized Desktop Application

## Features ✨

- ✅ Desktop Application (Electron)
- ✅ Local Database (SQLite)
- ✅ No Cloud Required
- ✅ Professional UI
- ✅ Complete Data Management
- ✅ Real-time Database

## System Requirements

- **OS:** Windows 7 or later
- **RAM:** 2GB minimum
- **Storage:** 500MB
- **Node.js:** v14 or later

## Installation

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/airport-maintenance.git
cd airport-maintenance
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Application
```bash
npm start
```

The application window will open automatically.

## File Structure

```
airport-maintenance/
├── main.js                          # Electron main process
├── server-local.js                  # Local server (optional)
├── airport_maintenance_fixed.html   # Application UI
├── package.json                     # Dependencies
└── README.md                        # This file
```

## Usage

1. **Start the application**
   ```bash
   npm start
   ```

2. **Use the interface**
   - Add users
   - Manage equipment
   - Record maintenance
   - View reports
   - All data saved locally

3. **Stop the application**
   - Close the window or press `Ctrl+Q`

## Database

All data is stored locally in:
```
C:\Users\[YourName]\AppData\Roaming\AirportMaintenance\database.db
```

### Tables
- **users** - User management
- **equipment** - Equipment tracking
- **maintenance** - Maintenance records
- **inspections** - Inspection reports
- **reports** - Monthly reports
- **logs** - Activity logs

## Building Installer

To create a standalone installer:

```bash
npm run build
```

This creates:
- `Airport Maintenance Setup.exe` (Installer)
- `Airport Maintenance.exe` (Portable)

## Features Detail

### User Management
- Add/edit/delete users
- Assign roles
- Track user activity

### Equipment Management
- Register equipment
- Track status
- Maintenance history
- Location tracking

### Maintenance Tracking
- Schedule maintenance
- Record completion
- Cost tracking
- Notes and findings

### Inspections
- Regular inspections
- Findings documentation
- Status tracking
- Reports generation

### Reports
- Monthly reports
- Statistics
- Performance metrics
- Export capabilities

## API Endpoints (if using server-local.js)

- `GET /api/users` - Get all users
- `POST /api/users` - Add user
- `GET /api/equipment` - Get equipment
- `POST /api/equipment` - Add equipment
- `GET /api/maintenance` - Get maintenance records
- `POST /api/maintenance` - Add maintenance record
- `GET /api/reports` - Get reports
- `GET /api/stats` - Get statistics

## Troubleshooting

### Issue: Application doesn't start
```
Solution:
1. Check Node.js installation: node --version
2. Reinstall dependencies: npm install
3. Check main.js exists in directory
```

### Issue: Database not found
```
Solution:
1. Database creates automatically on first run
2. Check folder: C:\Users\[YourName]\AppData\Roaming\AirportMaintenance\
3. Ensure write permissions
```

### Issue: npm install fails
```
Solution:
1. Delete node_modules: rm -r node_modules
2. Delete package-lock.json: rm package-lock.json
3. Run again: npm install
```

## Development

### Technologies Used
- **Electron** - Desktop framework
- **Node.js** - Runtime
- **SQLite3** - Database
- **Express.js** - Server (optional)
- **HTML/CSS/JS** - Frontend

### Project Structure
- Frontend: `airport_maintenance_fixed.html`
- Backend: `main.js` (Electron), `server-local.js` (Optional)
- Database: SQLite3

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is licensed under MIT License - see LICENSE file for details.

## Contact

- **Email:** support@airport.jo
- **Phone:** +962-6-XXXXXX
- **Website:** www.airport.jo

## Changelog

### Version 2.0.0
- Electron desktop app
- Local SQLite database
- Professional UI
- Complete API
- Real-time updates

### Version 1.0.0
- Initial release
- Web version
- Basic functionality

## Screenshots

### Main Interface
[Screenshot of application window]

### Equipment Management
[Screenshot of equipment page]

### Maintenance Records
[Screenshot of maintenance page]

### Reports
[Screenshot of reports page]

---

**© 2026 King Hussein Airport Authority**

Last Updated: February 15, 2026
