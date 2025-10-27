import express from 'express';
import { db } from '../utils/database.js';
import Joi from 'joi';

const router = express.Router();

// Validation schemas
const driveSettingSchema = Joi.object({
  category: Joi.string().required().valid(
    'student_photos',
    'id_cards', 
    'payment_screenshots',
    'documents',
    'certificates',
    'other'
  ),
  drive_link: Joi.string().uri().required(),
  description: Joi.string().optional().allow(''),
  is_active: Joi.boolean().optional().default(true)
});

const updateDriveSettingSchema = Joi.object({
  drive_link: Joi.string().uri().optional(),
  description: Joi.string().optional().allow(''),
  is_active: Joi.boolean().optional()
});

// GET /api/drive-settings - Get all Google Drive settings
router.get('/', async (req, res) => {
  try {
    const query = `
      SELECT 
        id,
        category,
        drive_link,
        description,
        is_active,
        created_at,
        updated_at
      FROM drive_settings 
      ORDER BY 
        CASE category 
          WHEN 'student_photos' THEN 1
          WHEN 'id_cards' THEN 2
          WHEN 'payment_screenshots' THEN 3
          WHEN 'documents' THEN 4
          WHEN 'certificates' THEN 5
          ELSE 6
        END,
        created_at ASC
    `;
    
    const rows = await db.all(query, []);
    
    res.json({
      success: true,
      data: rows,
      total: rows.length
    });
    
  } catch (error) {
    console.error('Error fetching drive settings:', error);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to fetch Google Drive settings'
    });
  }
});

// GET /api/drive-settings/:category - Get specific Google Drive setting by category
router.get('/:category', async (req, res) => {
  try {
    const { category } = req.params;
    
    const query = `
      SELECT 
        id,
        category,
        drive_link,
        description,
        is_active,
        created_at,
        updated_at
      FROM drive_settings 
      WHERE category = ?
    `;
    
    const row = await db.get(query, [category]);
    
    if (!row) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Google Drive setting for category '${category}' not found`
      });
    }
    
    res.json({
      success: true,
      data: row
    });
    
  } catch (error) {
    console.error('Error fetching drive setting:', error);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to fetch Google Drive setting'
    });
  }
});

// POST /api/drive-settings - Create new Google Drive setting
router.post('/', async (req, res) => {
  try {
    // Validate request body
    const { error, value } = driveSettingSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.details[0].message,
        details: error.details
      });
    }
    
    const { category, drive_link, description = '', is_active = true } = value;
    
    // Check if category already exists
    const existingRow = await db.get('SELECT id FROM drive_settings WHERE category = ?', [category]);
    
    if (existingRow) {
      return res.status(409).json({
        error: 'Conflict',
        message: `Google Drive setting for category '${category}' already exists. Use PUT to update.`
      });
    }
    
    // Insert new setting
    const insertResult = await db.run(
      'INSERT INTO drive_settings (category, drive_link, description, is_active) VALUES (?, ?, ?, ?)',
      [category, drive_link, description, is_active ? 1 : 0]
    );
    
    // Return the created setting
    const newSetting = await db.get(
      'SELECT id, category, drive_link, description, is_active, created_at, updated_at FROM drive_settings WHERE id = ?',
      [insertResult.lastID]
    );
    
    res.status(201).json({
      success: true,
      message: 'Google Drive setting created successfully',
      data: newSetting
    });
    
  } catch (error) {
    console.error('Error creating drive setting:', error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({
        error: 'Duplicate Entry',
        message: 'Google Drive setting for this category already exists'
      });
    }
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to create Google Drive setting'
    });
  }
});

// PUT /api/drive-settings/:category - Update Google Drive setting
router.put('/:category', async (req, res) => {
  try {
    const { category } = req.params;
    
    // Validate request body
    const { error, value } = updateDriveSettingSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        message: error.details[0].message,
        details: error.details
      });
    }
    
    // Check if setting exists
    const existingRow = await db.get('SELECT id FROM drive_settings WHERE category = ?', [category]);
    
    if (!existingRow) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Google Drive setting for category '${category}' not found`
      });
    }
    
    // Build update query dynamically
    const updateFields = [];
    const updateValues = [];
    
    if (value.drive_link !== undefined) {
      updateFields.push('drive_link = ?');
      updateValues.push(value.drive_link);
    }
    
    if (value.description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(value.description);
    }
    
    if (value.is_active !== undefined) {
      updateFields.push('is_active = ?');
      updateValues.push(value.is_active ? 1 : 0);
    }
    
    if (updateFields.length === 0) {
      return res.status(400).json({
        error: 'Validation Error',
        message: 'At least one field must be provided for update'
      });
    }
    
    updateValues.push(category);
    
    await db.run(
      `UPDATE drive_settings SET ${updateFields.join(', ')} WHERE category = ?`,
      updateValues
    );
    
    // Return the updated setting
    const updatedSetting = await db.get(
      'SELECT id, category, drive_link, description, is_active, created_at, updated_at FROM drive_settings WHERE category = ?',
      [category]
    );
    
    res.json({
      success: true,
      message: 'Google Drive setting updated successfully',
      data: updatedSetting
    });
    
  } catch (error) {
    console.error('Error updating drive setting:', error);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to update Google Drive setting'
    });
  }
});

// DELETE /api/drive-settings/:category - Delete Google Drive setting
router.delete('/:category', async (req, res) => {
  try {
    const { category } = req.params;
    
    // Check if setting exists
    const existingRow = await db.get('SELECT id FROM drive_settings WHERE category = ?', [category]);
    
    if (!existingRow) {
      return res.status(404).json({
        error: 'Not Found',
        message: `Google Drive setting for category '${category}' not found`
      });
    }
    
    // Delete the setting
    await db.run('DELETE FROM drive_settings WHERE category = ?', [category]);
    
    res.json({
      success: true,
      message: `Google Drive setting for category '${category}' deleted successfully`
    });
    
  } catch (error) {
    console.error('Error deleting drive setting:', error);
    res.status(500).json({
      error: 'Server Error',
      message: 'Failed to delete Google Drive setting'
    });
  }
});

export default router;