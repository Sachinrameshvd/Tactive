const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = process.env.NODE_ENV === 'test' ? ':memory:' : path.resolve(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

const initDb = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Users Table
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE,
          password TEXT,
          role TEXT
        )
      `);

      // Claims Table
      db.run(`
        CREATE TABLE IF NOT EXISTS claims (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          submitter_id INTEGER,
          amount REAL,
          description TEXT,
          status TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (submitter_id) REFERENCES users(id)
        )
      `);

      // Audit Log Table
      db.run(`
        CREATE TABLE IF NOT EXISTS audit_logs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          claim_id INTEGER,
          actor_id INTEGER,
          action TEXT,
          old_status TEXT,
          new_status TEXT,
          comment TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (claim_id) REFERENCES claims(id),
          FOREIGN KEY (actor_id) REFERENCES users(id)
        )
      `, async () => {
        
        // Add new columns for Phase 3 if they don't exist
        const addCol = (table, col, def) => {
          db.all(`PRAGMA table_info(${table})`, (err, rows) => {
            if (!err && !rows.some(r => r.name === col)) {
              db.run(`ALTER TABLE ${table} ADD COLUMN ${col} ${def}`);
            }
          });
        };
        addCol('claims', 'currency', 'TEXT DEFAULT "USD"');
        addCol('claims', 'usd_amount', 'REAL');
        addCol('audit_logs', 'currency', 'TEXT DEFAULT "USD"');
        addCol('audit_logs', 'usd_amount', 'REAL');
        addCol('claims', 'ai_audit_status', 'TEXT');
        addCol('claims', 'ai_audit_reason', 'TEXT');

        // Seed users if empty
        db.get('SELECT count(*) as count FROM users', async (err, row) => {
          if (row && row.count === 0) {
            const hash = await bcrypt.hash('password123', 10);
            const stmt = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
            stmt.run('employee1', hash, 'Employee');
            stmt.run('manager1', hash, 'Manager');
            stmt.run('finance1', hash, 'Finance');
            stmt.run('director1', hash, 'Director');
            stmt.run('employee_manager', hash, 'Manager'); // A manager who also submits claims
            stmt.finalize(resolve);
          } else {
            resolve();
          }
        });
      });
    });
  });
};

module.exports = { db, initDb };
