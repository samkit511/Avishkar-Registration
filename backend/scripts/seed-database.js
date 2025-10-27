import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Database path
const DB_PATH = join(__dirname, '..', 'data', 'avishkar.db');

// Sample registration data
const sampleRegistrations = [
  {
    id: uuidv4(),
    first_name: 'John',
    last_name: 'Doe',
    email: 'john.doe@example.com',
    phone_number: '+91 98765 43210',
    student_id: 'S12345',
    membership_type: 'Basic',
    campus_id: 'Main Campus',
    program_id: 'Computer Science',
    department_id: 'Engineering',
    year_of_study: 3,
    status: 'pending',
    address: '123 Tech Street, Bangalore, Karnataka',
    date_of_birth: '2001-03-15',
    created_at: '2024-01-15T10:30:00.000Z',
    updated_at: '2024-01-15T10:30:00.000Z'
  },
  {
    id: uuidv4(),
    first_name: 'Jane',
    last_name: 'Smith',
    email: 'jane.smith@example.com',
    phone_number: '+91 87654 32109',
    student_id: 'S12346',
    membership_type: 'Teachers',
    campus_id: 'North Campus',
    program_id: 'Information Technology',
    department_id: 'Engineering',
    year_of_study: 2,
    status: 'approved',
    address: '456 Innovation Road, Mumbai, Maharashtra',
    date_of_birth: '1985-07-22',
    created_at: '2024-01-16T14:20:00.000Z',
    updated_at: '2024-01-16T16:45:00.000Z'
  },
  {
    id: uuidv4(),
    first_name: 'Alex',
    last_name: 'Johnson',
    email: 'alex.johnson@example.com',
    phone_number: '+91 76543 21098',
    student_id: 'S12347',
    membership_type: 'Alumni',
    campus_id: 'South Campus',
    program_id: 'Business Administration',
    department_id: 'Management',
    year_of_study: 4,
    status: 'approved',
    address: '789 Startup Avenue, Pune, Maharashtra',
    date_of_birth: '1998-12-10',
    created_at: '2024-01-17T09:15:00.000Z',
    updated_at: '2024-01-17T09:15:00.000Z'
  },
  {
    id: uuidv4(),
    first_name: 'Priya',
    last_name: 'Patel',
    email: 'priya.patel@example.com',
    phone_number: '+91 65432 10987',
    student_id: 'S12348',
    membership_type: 'Basic',
    campus_id: 'East Campus',
    program_id: 'Data Science',
    department_id: 'Computer Science',
    year_of_study: 1,
    status: 'rejected',
    address: '321 Data Lane, Hyderabad, Telangana',
    date_of_birth: '2003-05-18',
    created_at: '2024-01-18T11:30:00.000Z',
    updated_at: '2024-01-19T15:20:00.000Z'
  },
  {
    id: uuidv4(),
    first_name: 'Raj',
    last_name: 'Kumar',
    email: 'raj.kumar@example.com',
    phone_number: '+91 54321 09876',
    student_id: 'S12349',
    membership_type: 'Teachers',
    campus_id: 'Main Campus',
    program_id: 'Mechanical Engineering',
    department_id: 'Engineering',
    year_of_study: 5,
    status: 'pending',
    address: '654 Research Circle, Chennai, Tamil Nadu',
    date_of_birth: '1979-11-03',
    created_at: '2024-01-19T08:45:00.000Z',
    updated_at: '2024-01-19T08:45:00.000Z'
  },
  {
    id: uuidv4(),
    first_name: 'Sneha',
    last_name: 'Sharma',
    email: 'sneha.sharma@example.com',
    phone_number: '+91 43210 98765',
    student_id: 'S12350',
    membership_type: 'Alumni',
    campus_id: 'West Campus',
    program_id: 'Biotechnology',
    department_id: 'Life Sciences',
    year_of_study: 3,
    status: 'approved',
    address: '987 Bio Park, Delhi, NCR',
    date_of_birth: '1995-08-14',
    created_at: '2024-01-20T13:10:00.000Z',
    updated_at: '2024-01-20T14:25:00.000Z'
  }
];

// Seed database function
const seedDatabase = () => {
  const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
      console.error('Error opening database:', err.message);
      return;
    }
    console.log('Connected to SQLite database for seeding...');
  });

  // Clear existing data
  db.run('DELETE FROM registrations', (err) => {
    if (err) {
      console.error('Error clearing existing data:', err.message);
      return;
    }
    console.log('🧹 Cleared existing registration data');
  });

  // Insert sample data
  const insertSQL = `
    INSERT INTO registrations (
      id, first_name, last_name, email, phone_number, student_id,
      membership_type, campus_id, program_id, department_id, year_of_study,
      status, address, date_of_birth, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const stmt = db.prepare(insertSQL);

  sampleRegistrations.forEach((registration, index) => {
    stmt.run([
      registration.id,
      registration.first_name,
      registration.last_name,
      registration.email,
      registration.phone_number,
      registration.student_id,
      registration.membership_type,
      registration.campus_id,
      registration.program_id,
      registration.department_id,
      registration.year_of_study,
      registration.status,
      registration.address,
      registration.date_of_birth,
      registration.created_at,
      registration.updated_at
    ], (err) => {
      if (err) {
        console.error(`Error inserting registration ${index + 1}:`, err.message);
        return;
      }
      console.log(`✅ Inserted registration ${index + 1}: ${registration.first_name} ${registration.last_name}`);
    });
  });

  stmt.finalize();

  // Close database connection
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
      return;
    }
    console.log('✅ Database seeding completed successfully');
    console.log(`📊 Inserted ${sampleRegistrations.length} sample registrations`);
  });
};

// Run seeding
seedDatabase();