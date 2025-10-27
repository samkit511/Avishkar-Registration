-- AVISHKAR Student Registration Database Schema
-- This schema defines the main registrations table that will store all student registration data

-- Create the registrations table
CREATE TABLE IF NOT EXISTS registrations (
    -- Primary key
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Personal Information (matching registration form fields)
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone_number VARCHAR(20),
    date_of_birth DATE,
    student_id VARCHAR(50) NOT NULL UNIQUE,
    address TEXT,
    
    -- Academic Information (matching registration form fields)
    campus_id VARCHAR(100), -- School/Institution Name (stored as text, not foreign key for simplicity)
    program_id VARCHAR(100), -- Program/Course Name (stored as text)
    department_id VARCHAR(100), -- Department Name (stored as text)
    year_of_study INTEGER CHECK (year_of_study BETWEEN 1 AND 5) DEFAULT 1,
    
    -- Membership Information
    membership_type VARCHAR(20) NOT NULL DEFAULT 'Basic' 
        CHECK (membership_type IN ('Basic', 'Teachers', 'Alumni')),
    
    -- File Storage (URLs to uploaded files)
    photo_url VARCHAR(500), -- Student photo file URL
    id_card_url VARCHAR(500), -- ID card file URL
    
    -- Status and Workflow
    status VARCHAR(20) NOT NULL DEFAULT 'pending' 
        CHECK (status IN ('pending', 'approved', 'rejected')),
    
    -- Audit Fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_registrations_email ON registrations(email);
CREATE INDEX IF NOT EXISTS idx_registrations_student_id ON registrations(student_id);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_membership_type ON registrations(membership_type);
CREATE INDEX IF NOT EXISTS idx_registrations_created_at ON registrations(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_registrations_campus_id ON registrations(campus_id);
CREATE INDEX IF NOT EXISTS idx_registrations_program_id ON registrations(program_id);

-- Create a trigger to automatically update the updated_at field
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_registrations_updated_at 
    BEFORE UPDATE ON registrations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some sample data for testing (matching the current sample data structure)
INSERT INTO registrations (
    first_name, last_name, email, phone_number, student_id, 
    membership_type, campus_id, program_id, department_id, 
    year_of_study, status, address, date_of_birth,
    created_at, updated_at
) VALUES 
(
    'John', 'Doe', 'john.doe@example.com', '+91 98765 43210', 'S12345',
    'Basic', 'Main Campus', 'Computer Science', 'Engineering',
    3, 'pending', '123 Tech Street, Bangalore, Karnataka', '2001-03-15',
    '2024-01-15T10:30:00Z', '2024-01-15T10:30:00Z'
),
(
    'Jane', 'Smith', 'jane.smith@example.com', '+91 87654 32109', 'S12346',
    'Teachers', 'North Campus', 'Information Technology', 'Engineering',
    2, 'approved', '456 Innovation Road, Mumbai, Maharashtra', '1985-07-22',
    '2024-01-16T14:20:00Z', '2024-01-16T16:45:00Z'
),
(
    'Alex', 'Johnson', 'alex.johnson@example.com', '+91 76543 21098', 'S12347',
    'Alumni', 'South Campus', 'Business Administration', 'Management',
    4, 'approved', '789 Startup Avenue, Pune, Maharashtra', '1998-12-10',
    '2024-01-17T09:15:00Z', '2024-01-17T09:15:00Z'
),
(
    'Priya', 'Patel', 'priya.patel@example.com', '+91 65432 10987', 'S12348',
    'Basic', 'East Campus', 'Data Science', 'Computer Science',
    1, 'rejected', '321 Data Lane, Hyderabad, Telangana', '2003-05-18',
    '2024-01-18T11:30:00Z', '2024-01-19T15:20:00Z'
),
(
    'Raj', 'Kumar', 'raj.kumar@example.com', '+91 54321 09876', 'S12349',
    'Teachers', 'Main Campus', 'Mechanical Engineering', 'Engineering',
    5, 'pending', '654 Research Circle, Chennai, Tamil Nadu', '1979-11-03',
    '2024-01-19T08:45:00Z', '2024-01-19T08:45:00Z'
),
(
    'Sneha', 'Sharma', 'sneha.sharma@example.com', '+91 43210 98765', 'S12350',
    'Alumni', 'West Campus', 'Biotechnology', 'Life Sciences',
    3, 'approved', '987 Bio Park, Delhi, NCR', '1995-08-14',
    '2024-01-20T13:10:00Z', '2024-01-20T14:25:00Z'
);

-- Create RLS (Row Level Security) policies for Supabase
-- These will control access to the data based on user permissions
-- For now, we'll allow all operations, but you can customize these later

-- Enable RLS on the table
ALTER TABLE registrations ENABLE ROW LEVEL SECURITY;

-- Policy for reading data (allow all authenticated users to read)
CREATE POLICY "Allow authenticated users to read registrations" ON registrations
    FOR SELECT TO authenticated USING (true);

-- Policy for inserting data (allow all users to insert - for registration form)
CREATE POLICY "Allow all users to insert registrations" ON registrations
    FOR INSERT TO anon, authenticated WITH CHECK (true);

-- Policy for updating data (allow authenticated users to update)
CREATE POLICY "Allow authenticated users to update registrations" ON registrations
    FOR UPDATE TO authenticated USING (true);

-- Policy for deleting data (allow authenticated users to delete)
CREATE POLICY "Allow authenticated users to delete registrations" ON registrations
    FOR DELETE TO authenticated USING (true);

-- Grant permissions (adjust as needed based on your authentication setup)
-- GRANT ALL ON registrations TO authenticated;
-- GRANT INSERT ON registrations TO anon; -- Allow anonymous registration