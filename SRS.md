

---

# 📘 Student Registration & Management System Spec

---

## 1. 🧩 Data Model

### Tables

#### `students`
| Field             | Type        | Constraints                     |
|------------------|-------------|----------------------------------|
| id               | UUID        | Primary Key                      |
| student_id       | Text        | Unique, Not Null                 |
| full_name        | Text        | Not Null                         |
| email            | Text        | Unique, Not Null                 |
| phone            | Text        | Optional                         |
| department       | Text        | FK to `departments`             |
| program          | Text        | FK to `programs`                |
| year             | Integer     | 1–5                              |
| School           | Text        | FK to `campuses`                |
| membership_type  | Text        | Enum: Basic, Premium, Alumni     |
| registration_date| Timestamp   | Default: now()                   |
| status           | Text        | Enum: Pending, Active, Inactive |
| photo_url        | Text        | Optional                         |
| id_card_url      | Text        | Optional                         |
| created_at       | Timestamp   | Default: now()                   |
| updated_at       | Timestamp   | Auto-update                      |
| deleted_at       | Timestamp   | Soft delete                      |

#### `departments`, `programs`, `campuses`
Simple lookup tables with `id`, `name`, and optional `code`.

#### `audit_logs`
| Field        | Type      | Description                       |
|-------------|-----------|-----------------------------------|
| id          | UUID      | Primary Key                       |
| user_id     | UUID      | FK to `users`                     |
| action      | Text      | e.g., "update", "delete"          |
| table_name  | Text      | e.g., "students"                  |
| record_id   | UUID      | Affected record                   |
| changes     | JSONB     | Before/after snapshot             |
| timestamp   | Timestamp | Default: now()                    |

---

## 2. 🔐 Authentication & RBAC

### Supabase Auth
- Students: Email + Password, Magic Link
- Admins/Staff: OAuth via Google/Microsoft

### Roles

| Role     | Permissions                                                                 |
|----------|------------------------------------------------------------------------------|
| Admin    | Full access: CRUD, audit logs, exports, approvals, settings                 |
| Staff    | CRUD on student data, view stats, no settings                               |
| Reviewer | Can approve/reject registrations                                            |
| Student  | Self-registration, view/edit own profile                                    |

---

## 3. 🧭 Registration Flow

1. Student visits registration page  
2. Enters email → OTP verification  
3. If email exists → pre-fill form  
4. Uploads photo + ID card  
5. Submits → status = “Pending”  
6. Admin/Reviewer approves → status = “Active”

---

## 4. 📋 API Endpoints

### Auth
```http
POST /auth/signup
POST /auth/login
POST /auth/magic-link
```

### Students
```http
GET /students?filter=...
POST /students
PUT /students/:id
DELETE /students/:id  // soft delete
POST /students/bulk-import
POST /students/:id/approve
```

### Audit Logs
```http
GET /audit-logs?record_id=...
```

### Exports
```http
GET /export/students.csv
GET /export/students.xlsx
```

---

## 5. 🖥️ UI Screens

### Admin Dashboard
- Stats: total users, new/week, active/inactive
- Filters: dept, year, status, date range
- Bulk actions: tag, delete, export

### Registration Form
- Email OTP verification
- Pre-fill if matched
- Upload photo + ID card
- Submit → pending approval

### Approval Queue
- List of pending registrations
- Approve/Reject with notes

---

## 6. 📊 Reporting

### Metrics
- Total users  
- New registrations per day/week  
- Active vs. inactive  
- By department/year  
- Approval rate  
- Login activity

### Scheduled Reports
- Weekly XLSX emailed to Admins

---

## 7. 🎨 UI/UX

- Tailwind + shadcn/ui  
- Responsive design  
- Dark mode toggle  
- WCAG 2.1 AA compliance  
- English only (i18n-ready)

---

## 8. ⚙️ DevOps

- Environments: Dev, Stage, Prod  
- Hosting: Vercel  
- CI/CD: GitHub Actions  
- Supabase PITR + weekly exports

---

## 9. 🛡️ Compliance & Security

- Data residency: India region  
- Consent checkbox + privacy policy  
- CAPTCHA on registration  
- Rate limiting on auth endpoints  
- Brute-force protection via Supabase

---

## 10. 🚀 Performance & Scale

- Initial: 5k users  
- Peak: 100k users  
- Server-side pagination (50–100 rows)  
- Indexed filters  
- 99.9% uptime target

---

## 11. ✅ Acceptance Criteria

| Feature                  | Criteria                                                                 |
|--------------------------|--------------------------------------------------------------------------|
| Registration             | Email OTP, pre-fill, file upload, pending status                        |
| Approval Workflow        | Admin can approve/reject, status updates, audit logged                  |
| Search & Filter          | Multi-field filters, date range, tags                                   |
| Bulk Operations          | Import, update, delete, tag                                              |
| Export                   | XLSX/CSV, filtered or full                                               |
| Audit Trail              | Every edit tracked with timestamp and user                              |
| Role-Based Access        | Permissions enforced via Supabase RLS                                   |
| UI/UX                    | Responsive, accessible, dark mode toggle                                |
| Security                 | CAPTCHA, rate limiting, brute-force protection                          |
| Reporting                | Dashboard stats + scheduled email reports                               |

---

