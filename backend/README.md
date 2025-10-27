# AVISHKAR Registration Backend

A complete backend API for the AVISHKAR student registration system using Express.js and SQLite.

## Features

✅ **Complete CRUD Operations**
- Create, Read, Update, Delete student registrations
- Bulk operations for management efficiency
- Data validation and error handling

✅ **File Upload System**
- Student photo uploads
- ID card document uploads
- File type and size validation
- Secure file storage

✅ **Analytics & Reporting**
- Registration statistics
- Demographic breakdowns
- Trend analysis over time
- CSV export functionality

✅ **Database Management**
- SQLite database (no external setup required)
- Automatic schema migration
- Sample data seeding
- Data integrity constraints

## Quick Start

### Automatic Setup (Recommended)

From the main project directory, run:
```bash
./setup.bat
```

This will automatically:
1. Install all dependencies
2. Set up the database
3. Populate sample data
4. Display startup instructions

### Manual Setup

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Setup Database**
   ```bash
   npm run setup-db
   ```

3. **Add Sample Data (Optional)**
   ```bash
   npm run seed-db
   ```

4. **Start Server**
   ```bash
   npm run dev
   ```

## API Endpoints

### Health Check
- `GET /api/health` - Server health status

### Registrations
- `GET /api/registrations` - Get all registrations (with filters)
- `GET /api/registrations/:id` - Get single registration
- `POST /api/registrations` - Create new registration
- `PUT /api/registrations/:id` - Update registration
- `DELETE /api/registrations/:id` - Delete registration
- `POST /api/registrations/bulk-update` - Bulk update registrations
- `DELETE /api/registrations/bulk-delete` - Bulk delete registrations
- `GET /api/registrations/check/unique` - Check email/student ID uniqueness

### File Uploads
- `POST /api/uploads/photo` - Upload student photo
- `POST /api/uploads/id-card` - Upload ID card
- `POST /api/uploads/multiple` - Upload multiple files
- `DELETE /api/uploads/photo/:filename` - Delete photo
- `DELETE /api/uploads/id-card/:filename` - Delete ID card

### Analytics
- `GET /api/analytics/stats` - Registration statistics
- `GET /api/analytics/trends` - Registration trends
- `GET /api/analytics/demographics` - Demographic breakdown
- `GET /api/analytics/export` - Export analytics as CSV

## Database Schema

The system uses a single `registrations` table with the following columns:

### Personal Information
- `first_name` - Student's first name
- `last_name` - Student's last name
- `email` - Email address (unique)
- `phone_number` - Contact number
- `date_of_birth` - Date of birth
- `student_id` - Student ID (unique)
- `address` - Full address

### Academic Information
- `campus_id` - School/Institution name
- `program_id` - Program/Course name
- `department_id` - Department name
- `year_of_study` - Year (1-5)
- `membership_type` - Basic/Teachers/Alumni

### System Fields
- `id` - Primary key (UUID)
- `photo_url` - Student photo file URL
- `id_card_url` - ID card file URL
- `status` - pending/approved/rejected
- `created_at` - Registration date
- `updated_at` - Last modification date

## Configuration

Environment variables (backend/.env):
```
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
DB_PATH=./data/avishkar.db
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/jpg,image/png,image/webp
```

## File Storage

- Uploaded files are stored in `backend/uploads/`
- Photos: `backend/uploads/photos/`
- ID Cards: `backend/uploads/id-cards/`
- Files are accessible via `/uploads/` URL path
- Maximum file size: 5MB
- Allowed formats: JPEG, PNG, WebP

## Development

### Database Commands
```bash
npm run setup-db    # Create database and tables
npm run seed-db     # Add sample data
```

### Server Commands
```bash
npm start          # Production mode
npm run dev        # Development mode (with nodemon)
```

### Testing API

Use tools like Postman or curl to test endpoints:

```bash
# Health check
curl http://localhost:3001/api/health

# Get all registrations
curl http://localhost:3001/api/registrations

# Create registration
curl -X POST http://localhost:3001/api/registrations \
  -H "Content-Type: application/json" \
  -d '{"first_name":"John","last_name":"Doe","email":"john@example.com","student_id":"S001","membership_type":"Basic"}'
```

## Error Handling

The API provides detailed error responses:

```json
{
  "error": "Validation Error",
  "message": "Email address is required",
  "details": [...]
}
```

Common error types:
- `400` Validation Error
- `404` Not Found
- `409` Duplicate Entry (email/student ID)
- `500` Server Error

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production` in environment variables
2. Use a process manager like PM2
3. Set up reverse proxy (nginx)
4. Configure SSL certificates
5. Set up database backups

## Support

For issues or questions:
1. Check the logs in the terminal
2. Verify database connection
3. Ensure all dependencies are installed
4. Check file permissions for uploads directory