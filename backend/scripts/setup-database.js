import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database path
const DB_PATH = join(__dirname, '..', 'data', 'avishkar.db');

// Create database and tables
const setupDatabase = () => {
  const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Error opening database:', err.message);
      return;
    }
    console.log('Connected to SQLite database at:', DB_PATH);
  });

  // SQL to create registrations table
  const createRegistrationsTable = `
    CREATE TABLE IF NOT EXISTS registrations (
      id TEXT PRIMARY KEY,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone_number TEXT,
      date_of_birth TEXT,
      student_id TEXT NOT NULL UNIQUE,
      address TEXT,
      campus_id TEXT,
      program_id TEXT,
      department_id TEXT,
      year_of_study INTEGER DEFAULT 1 CHECK (year_of_study BETWEEN 1 AND 5),
      membership_type TEXT NOT NULL DEFAULT 'Basic' CHECK (membership_type IN ('Basic', 'Teachers', 'Alumni')),
      photo_url TEXT,
      id_card_url TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `;

  // SQL to create Google Drive settings table
  const createSettingsTable = `
    CREATE TABLE IF NOT EXISTS drive_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL UNIQUE,
      drive_link TEXT NOT NULL,
      description TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `;

  // SQL to create indexes
  const createIndexes = [
    'CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email);',
    'CREATE INDEX IF NOT EXISTS idx_registrations_student_id ON registrations(student_id);',
    'CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);',
    'CREATE INDEX IF NOT EXISTS idx_registrations_membership_type ON registrations(membership_type);',
    'CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON registrations(created_at DESC);',
    'CREATE INDEX IF NOT EXISTS idx_registrations_campus_id ON registrations(campus_id);',
    'CREATE INDEX IF NOT EXISTS idx_registrations_program_id ON registrations(program_id);'
  ];

  // SQL to create triggers for updated_at
  const createTriggers = [
    `CREATE TRIGGER IF NOT EXISTS update_registrations_updated_at 
     AFTER UPDATE ON registrations
     BEGIN
       UPDATE registrations SET updated_at = datetime('now') WHERE id = NEW.id;
     END;`,
    `CREATE TRIGGER IF NOT EXISTS update_drive_settings_updated_at 
     AFTER UPDATE ON drive_settings
     BEGIN
       UPDATE drive_settings SET updated_at = datetime('now') WHERE id = NEW.id;
     END;`
  ];

  // Execute table creation
  db.run(createRegistrationsTable, (err) => {
    if (err) {
      console.error('Error creating registrations table:', err.message);
      return;
    }
    console.log('✅ Registrations table created successfully');
  });

  // Execute settings table creation
  db.run(createSettingsTable, (err) => {
    if (err) {
      console.error('Error creating drive_settings table:', err.message);
      return;
    }
    console.log('✅ Drive settings table created successfully');
  });

  // Execute indexes creation
  createIndexes.forEach((indexSQL, i) => {
    db.run(indexSQL, (err) => {
      if (err) {
        console.error(`Error creating index ${i + 1}:`, err.message);
        return;
      }
      console.log(`✅ Index ${i + 1} created successfully`);
    });
  });

  // Execute triggers creation
  createTriggers.forEach((triggerSQL, i) => {
    db.run(triggerSQL, (err) => {
      if (err) {
        console.error(`Error creating trigger ${i + 1}:`, err.message);
        return;
      }
      console.log(`✅ Trigger ${i + 1} created successfully`);
    });
  });

  // Close database connection
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
      return;
    }
    console.log('✅ Database setup completed successfully');
    console.log('Database location:', DB_PATH);
  });
};

// Create data directory if it doesn't exist
import { mkdirSync, existsSync } from 'fs';
const dataDir = join(__dirname, '..', 'data');
if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
  console.log('📁 Created data directory');
}

// Run setup
setupDatabase();