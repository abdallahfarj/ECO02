const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const http = require('http');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// إعدادات قاعدة البيانات المحلية
const dbPath = path.join(process.env.APPDATA || process.env.HOME, 'AirportMaintenance', 'database.db');
const dbDir = path.dirname(dbPath);

// إنشاء مجلد قاعدة البيانات إذا لم يكن موجوداً
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// فتح قاعدة البيانات
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Database Error:', err);
    } else {
        console.log('Database connected: ' + dbPath);
        initDatabase();
    }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(__dirname));

// إنشاء جداول قاعدة البيانات
function initDatabase() {
    // جدول المستخدمين
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE,
            role TEXT DEFAULT 'user',
            phone TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // جدول المعدات
    db.run(`
        CREATE TABLE IF NOT EXISTS equipment (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            code TEXT UNIQUE,
            location TEXT,
            status TEXT DEFAULT 'active',
            last_maintenance DATE,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // جدول الصيانة
    db.run(`
        CREATE TABLE IF NOT EXISTS maintenance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            equipment_id INTEGER,
            date DATE NOT NULL,
            technician TEXT,
            type TEXT,
            status TEXT DEFAULT 'pending',
            cost DECIMAL,
            notes TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(equipment_id) REFERENCES equipment(id)
        )
    `);

    // جدول الفحوصات
    db.run(`
        CREATE TABLE IF NOT EXISTS inspections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            equipment_id INTEGER,
            date DATE NOT NULL,
            inspector TEXT,
            findings TEXT,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(equipment_id) REFERENCES equipment(id)
        )
    `);

    // جدول التقارير
    db.run(`
        CREATE TABLE IF NOT EXISTS reports (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            month TEXT,
            year TEXT,
            maintenance_count INTEGER,
            inspection_count INTEGER,
            issues_found INTEGER,
            issues_resolved INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    // جدول الإجراءات
    db.run(`
        CREATE TABLE IF NOT EXISTS logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user TEXT,
            action TEXT,
            table_name TEXT,
            record_id INTEGER,
            details TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);

    console.log('Database tables initialized');
}

// ==================== API Routes ====================

// 1. مسارات المستخدمين
app.get('/api/users', (req, res) => {
    db.all('SELECT * FROM users', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

app.post('/api/users', (req, res) => {
    const { name, email, role, phone } = req.body;
    db.run(
        'INSERT INTO users (name, email, role, phone) VALUES (?, ?, ?, ?)',
        [name, email, role, phone],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, name, email, role, phone });
            }
        }
    );
});

// 2. مسارات المعدات
app.get('/api/equipment', (req, res) => {
    db.all('SELECT * FROM equipment', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

app.post('/api/equipment', (req, res) => {
    const { name, code, location, status, notes } = req.body;
    db.run(
        'INSERT INTO equipment (name, code, location, status, notes) VALUES (?, ?, ?, ?, ?)',
        [name, code, location, status || 'active', notes],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, name, code, location, status, notes });
            }
        }
    );
});

// 3. مسارات الصيانة
app.get('/api/maintenance', (req, res) => {
    db.all(
        'SELECT m.*, e.name as equipment_name FROM maintenance m LEFT JOIN equipment e ON m.equipment_id = e.id',
        (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json(rows);
            }
        }
    );
});

app.post('/api/maintenance', (req, res) => {
    const { equipment_id, date, technician, type, status, cost, notes } = req.body;
    db.run(
        'INSERT INTO maintenance (equipment_id, date, technician, type, status, cost, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [equipment_id, date, technician, type, status || 'pending', cost, notes],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, equipment_id, date, technician, type, status, cost, notes });
            }
        }
    );
});

// 4. مسارات الفحوصات
app.get('/api/inspections', (req, res) => {
    db.all(
        'SELECT i.*, e.name as equipment_name FROM inspections i LEFT JOIN equipment e ON i.equipment_id = e.id',
        (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
            } else {
                res.json(rows);
            }
        }
    );
});

app.post('/api/inspections', (req, res) => {
    const { equipment_id, date, inspector, findings, status } = req.body;
    db.run(
        'INSERT INTO inspections (equipment_id, date, inspector, findings, status) VALUES (?, ?, ?, ?, ?)',
        [equipment_id, date, inspector, findings, status || 'pending'],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, equipment_id, date, inspector, findings, status });
            }
        }
    );
});

// 5. مسارات التقارير
app.get('/api/reports', (req, res) => {
    db.all('SELECT * FROM reports ORDER BY year DESC, month DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

app.post('/api/reports', (req, res) => {
    const { month, year, maintenance_count, inspection_count, issues_found, issues_resolved } = req.body;
    db.run(
        'INSERT INTO reports (month, year, maintenance_count, inspection_count, issues_found, issues_resolved) VALUES (?, ?, ?, ?, ?, ?)',
        [month, year, maintenance_count, inspection_count, issues_found, issues_resolved],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
            } else {
                res.json({ id: this.lastID, month, year, maintenance_count, inspection_count, issues_found, issues_resolved });
            }
        }
    );
});

// 6. مسارات السجلات
app.get('/api/logs', (req, res) => {
    db.all('SELECT * FROM logs ORDER BY created_at DESC LIMIT 100', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows);
        }
    });
});

// 7. تحديث البيانات
app.put('/api/equipment/:id', (req, res) => {
    const { id } = req.params;
    const { name, code, location, status, notes } = req.body;
    db.run(
        'UPDATE equipment SET name=?, code=?, location=?, status=?, notes=? WHERE id=?',
        [name, code, location, status, notes, id],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
            } else {
                res.json({ id, name, code, location, status, notes });
            }
        }
    );
});

app.put('/api/maintenance/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    db.run(
        'UPDATE maintenance SET status=? WHERE id=?',
        [status, id],
        function(err) {
            if (err) {
                res.status(400).json({ error: err.message });
            } else {
                res.json({ id, status });
            }
        }
    );
});

// 8. حذف البيانات
app.delete('/api/equipment/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM equipment WHERE id=?', [id], function(err) {
        if (err) {
            res.status(400).json({ error: err.message });
        } else {
            res.json({ id, deleted: true });
        }
    });
});

// 9. الإحصائيات
app.get('/api/stats', (req, res) => {
    db.all(`
        SELECT 
            (SELECT COUNT(*) FROM users) as total_users,
            (SELECT COUNT(*) FROM equipment) as total_equipment,
            (SELECT COUNT(*) FROM maintenance) as total_maintenance,
            (SELECT COUNT(*) FROM inspections) as total_inspections,
            (SELECT COUNT(*) FROM maintenance WHERE status='pending') as pending_maintenance,
            (SELECT COUNT(*) FROM inspections WHERE status='pending') as pending_inspections
    `, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
        } else {
            res.json(rows[0]);
        }
    });
});

// 10. Export البيانات
app.get('/api/export', (req, res) => {
    const backup = {};
    
    db.serialize(() => {
        db.all('SELECT * FROM users', (err, users) => {
            backup.users = users || [];
        });
        
        db.all('SELECT * FROM equipment', (err, equipment) => {
            backup.equipment = equipment || [];
        });
        
        db.all('SELECT * FROM maintenance', (err, maintenance) => {
            backup.maintenance = maintenance || [];
        });
        
        db.all('SELECT * FROM inspections', (err, inspections) => {
            backup.inspections = inspections || [];
        });
        
        db.all('SELECT * FROM reports', (err, reports) => {
            backup.reports = reports || [];
        });
        
        setTimeout(() => {
            res.json(backup);
        }, 100);
    });
});

// تشغيل السيرفر
const PORT = 3000;
server.listen(PORT, '0.0.0.0', () => {
    console.log('╔════════════════════════════════════════════╗');
    console.log('║   Airport Maintenance System v2.0          ║');
    console.log('║   Centralized Local System                 ║');
    console.log('╚════════════════════════════════════════════╝');
    console.log('');
    console.log('[✓] Server running on: http://localhost:' + PORT);
    console.log('[✓] Database: ' + dbPath);
    console.log('[✓] Data stored locally on this computer');
    console.log('');
    console.log('Open in browser: http://localhost:' + PORT);
});

// إغلاق قاعدة البيانات بأمان
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Database close error:', err.message);
        } else {
            console.log('\nDatabase closed');
        }
        process.exit(0);
    });
});
