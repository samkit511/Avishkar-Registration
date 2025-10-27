import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import Joi from 'joi';
import { db } from '../utils/database.js';

const router = express.Router();

// Validation schema for registration data
const registrationSchema = Joi.object({
  first_name: Joi.string().min(1).max(100).required(),
  last_name: Joi.string().min(1).max(100).required(),
  email: Joi.string().email().max(255).required(),
  phone_number: Joi.string().max(20).optional().allow(''),
  date_of_birth: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).optional().allow(''),
  student_id: Joi.string().min(1).max(50).required(),
  address: Joi.string().optional().allow(''),
  campus_id: Joi.string().max(100).optional().allow(''),
  program_id: Joi.string().max(100).optional().allow(''),
  department_id: Joi.string().max(100).optional().allow(''),
  year_of_study: Joi.number().integer().min(1).max(5).default(1),
  membership_type: Joi.string().valid('Basic', 'Teachers', 'Alumni').default('Basic'),
  photo_url: Joi.string().max(500).optional().allow(''),
  id_card_url: Joi.string().max(500).optional().allow(''),
  status: Joi.string().valid('pending', 'approved', 'rejected').default('pending')
});

// GET /api/registrations - Get all registrations with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      status,
      membership_type,
      campus_id,
      program_id,
      department_id,
      search,
      sort_field = 'created_at',
      sort_direction = 'desc'
    } = req.query;

    // Build WHERE clause for filtering
    const conditions = [];
    const params = [];

    if (status && status !== 'all') {
      conditions.push('status = ?');
      params.push(status);
    }

    if (membership_type && membership_type !== 'all') {
      conditions.push('membership_type = ?');
      params.push(membership_type);
    }

    if (campus_id) {
      conditions.push('campus_id LIKE ?');
      params.push(`%${campus_id}%`);
    }

    if (program_id) {
      conditions.push('program_id LIKE ?');
      params.push(`%${program_id}%`);
    }

    if (department_id) {
      conditions.push('department_id LIKE ?');
      params.push(`%${department_id}%`);
    }

    if (search) {
      conditions.push('(first_name LIKE ? OR last_name LIKE ? OR email LIKE ? OR student_id LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Validate sort field to prevent SQL injection
    const validSortFields = ['id', 'first_name', 'last_name', 'email', 'student_id', 'membership_type', 'status', 'created_at', 'updated_at'];
    const sortField = validSortFields.includes(sort_field) ? sort_field : 'created_at';
    const sortDirection = sort_direction === 'asc' ? 'ASC' : 'DESC';

    // Get total count
    const countSQL = `SELECT COUNT(*) as total FROM registrations ${whereClause}`;
    const countResult = await db.get(countSQL, params);
    const total = countResult.total;

    // Calculate pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const hasMore = offset + parseInt(limit) < total;

    // Get paginated data
    const dataSQL = `
      SELECT * FROM registrations 
      ${whereClause}
      ORDER BY ${sortField} ${sortDirection}
      LIMIT ? OFFSET ?
    `;
    const dataParams = [...params, parseInt(limit), offset];
    const registrations = await db.all(dataSQL, dataParams);

    res.json({
      data: registrations,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        hasMore
      }
    });
  } catch (error) {
    console.error('Error fetching registrations:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to fetch registrations'
    });
  }
});

// GET /api/registrations/:id - Get a specific registration
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const registration = await db.get(
      'SELECT * FROM registrations WHERE id = ?',
      [id]
    );

    if (!registration) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Registration not found'
      });
    }

    res.json({ data: registration });
  } catch (error) {
    console.error('Error fetching registration:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to fetch registration'
    });
  }
});

// POST /api/registrations - Create a new registration
router.post('/', async (req, res) => {
  try {
    // Validate request data
    const { error, value } = registrationSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.details[0].message,
        details: error.details
      });
    }

    // Check for unique constraints
    const existingEmail = await db.get(
      'SELECT id FROM registrations WHERE email = ?',
      [value.email]
    );
    
    if (existingEmail) {
      return res.status(409).json({
        error: 'Duplicate Entry',
        message: 'Email address already exists'
      });
    }

    const existingStudentId = await db.get(
      'SELECT id FROM registrations WHERE student_id = ?',
      [value.student_id]
    );

    if (existingStudentId) {
      return res.status(409).json({
        error: 'Duplicate Entry',
        message: 'Student ID already exists'
      });
    }

    // Create new registration
    const id = uuidv4();
    const now = new Date().toISOString();

    const insertSQL = `
      INSERT INTO registrations (
        id, first_name, last_name, email, phone_number, date_of_birth,
        student_id, address, campus_id, program_id, department_id,
        year_of_study, membership_type, photo_url, id_card_url, status,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    await db.run(insertSQL, [
      id,
      value.first_name,
      value.last_name,
      value.email,
      value.phone_number || null,
      value.date_of_birth || null,
      value.student_id,
      value.address || null,
      value.campus_id || null,
      value.program_id || null,
      value.department_id || null,
      value.year_of_study,
      value.membership_type,
      value.photo_url || null,
      value.id_card_url || null,
      value.status,
      now,
      now
    ]);

    // Fetch the created registration
    const newRegistration = await db.get(
      'SELECT * FROM registrations WHERE id = ?',
      [id]
    );

    res.status(201).json({
      message: 'Registration created successfully',
      data: newRegistration
    });
  } catch (error) {
    console.error('Error creating registration:', error);
    
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({
        error: 'Duplicate Entry',
        message: 'Email or Student ID already exists'
      });
    }

    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to create registration'
    });
  }
});

// PUT /api/registrations/:id - Update a registration
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Check if registration exists
    const existingRegistration = await db.get(
      'SELECT * FROM registrations WHERE id = ?',
      [id]
    );

    if (!existingRegistration) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Registration not found'
      });
    }

    // Validate request data (make all fields optional for updates)
    const updateSchema = registrationSchema.fork(Object.keys(registrationSchema.describe().keys), (schema) => schema.optional());
    const { error, value } = updateSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.details[0].message,
        details: error.details
      });
    }

    // Check for unique constraints (excluding current record)
    if (value.email) {
      const existingEmail = await db.get(
        'SELECT id FROM registrations WHERE email = ? AND id != ?',
        [value.email, id]
      );
      
      if (existingEmail) {
        return res.status(409).json({
          error: 'Duplicate Entry',
          message: 'Email address already exists'
        });
      }
    }

    if (value.student_id) {
      const existingStudentId = await db.get(
        'SELECT id FROM registrations WHERE student_id = ? AND id != ?',
        [value.student_id, id]
      );

      if (existingStudentId) {
        return res.status(409).json({
          error: 'Duplicate Entry',
          message: 'Student ID already exists'
        });
      }
    }

    // Build update query dynamically
    const updateFields = Object.keys(value).filter(key => value[key] !== undefined);
    const setClause = updateFields.map(field => `${field} = ?`).join(', ');
    const updateValues = updateFields.map(field => value[field] || null);
    
    const updateSQL = `
      UPDATE registrations 
      SET ${setClause}, updated_at = ?
      WHERE id = ?
    `;
    
    await db.run(updateSQL, [...updateValues, new Date().toISOString(), id]);

    // Fetch the updated registration
    const updatedRegistration = await db.get(
      'SELECT * FROM registrations WHERE id = ?',
      [id]
    );

    res.json({
      message: 'Registration updated successfully',
      data: updatedRegistration
    });
  } catch (error) {
    console.error('Error updating registration:', error);
    
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({
        error: 'Duplicate Entry',
        message: 'Email or Student ID already exists'
      });
    }

    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to update registration'
    });
  }
});

// DELETE /api/registrations/:id - Delete a registration
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.run(
      'DELETE FROM registrations WHERE id = ?',
      [id]
    );

    if (result.changes === 0) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Registration not found'
      });
    }

    res.json({
      message: 'Registration deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting registration:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to delete registration'
    });
  }
});

// POST /api/registrations/bulk-update - Bulk update registrations
router.post('/bulk-update', async (req, res) => {
  try {
    const { ids, updateData } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'IDs array is required'
      });
    }

    if (!updateData || typeof updateData !== 'object') {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Update data is required'
      });
    }

    // Validate update data
    const updateSchema = registrationSchema.fork(Object.keys(registrationSchema.describe().keys), (schema) => schema.optional());
    const { error, value } = updateSchema.validate(updateData);
    
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.details[0].message
      });
    }

    // Build update query
    const updateFields = Object.keys(value).filter(key => value[key] !== undefined);
    const setClause = updateFields.map(field => `${field} = ?`).join(', ');
    const updateValues = updateFields.map(field => value[field] || null);
    const placeholders = ids.map(() => '?').join(', ');

    const updateSQL = `
      UPDATE registrations 
      SET ${setClause}, updated_at = ?
      WHERE id IN (${placeholders})
    `;

    const result = await db.run(updateSQL, [...updateValues, new Date().toISOString(), ...ids]);

    res.json({
      message: `${result.changes} registrations updated successfully`,
      updated_count: result.changes
    });
  } catch (error) {
    console.error('Error bulk updating registrations:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to bulk update registrations'
    });
  }
});

// DELETE /api/registrations/bulk-delete - Bulk delete registrations
router.delete('/bulk-delete', async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'IDs array is required'
      });
    }

    const placeholders = ids.map(() => '?').join(', ');
    const deleteSQL = `DELETE FROM registrations WHERE id IN (${placeholders})`;

    const result = await db.run(deleteSQL, ids);

    res.json({
      message: `${result.changes} registrations deleted successfully`,
      deleted_count: result.changes
    });
  } catch (error) {
    console.error('Error bulk deleting registrations:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to bulk delete registrations'
    });
  }
});

// GET /api/registrations/check/unique - Check email and student ID uniqueness
router.get('/check/unique', async (req, res) => {
  try {
    const { email, student_id, exclude_id } = req.query;

    const checks = {};

    if (email) {
      const query = exclude_id 
        ? 'SELECT id FROM registrations WHERE email = ? AND id != ?'
        : 'SELECT id FROM registrations WHERE email = ?';
      const params = exclude_id ? [email, exclude_id] : [email];
      const result = await db.get(query, params);
      checks.emailExists = !!result;
    }

    if (student_id) {
      const query = exclude_id
        ? 'SELECT id FROM registrations WHERE student_id = ? AND id != ?'
        : 'SELECT id FROM registrations WHERE student_id = ?';
      const params = exclude_id ? [student_id, exclude_id] : [student_id];
      const result = await db.get(query, params);
      checks.studentIdExists = !!result;
    }

    res.json(checks);
  } catch (error) {
    console.error('Error checking uniqueness:', error);
    res.status(500).json({
      error: 'Database Error',
      message: 'Failed to check uniqueness'
    });
  }
});

export default router;