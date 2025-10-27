import express from 'express';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync, unlinkSync } from 'fs';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = join(__dirname, '..', '..', 'uploads');
const photosDir = join(uploadsDir, 'photos');
const idCardsDir = join(uploadsDir, 'id-cards');

[uploadsDir, photosDir, idCardsDir].forEach(dir => {
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
    console.log(`📁 Created directory: ${dir}`);
  }
});

// File filter for images only
const imageFilter = (req, file, cb) => {
  // Check if file is an image
  if (file.mimetype.startsWith('image/')) {
    // Additional check for specific formats
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'), false);
    }
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// Configure multer for photo uploads
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, photosDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `photo-${uuidv4()}-${Date.now()}${getFileExtension(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Configure multer for ID card uploads
const idCardStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, idCardsDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `idcard-${uuidv4()}-${Date.now()}${getFileExtension(file.originalname)}`;
    cb(null, uniqueName);
  }
});

// Helper function to get file extension
function getFileExtension(filename) {
  return filename.substring(filename.lastIndexOf('.'));
}

// Configure multer instances
const photoUpload = multer({
  storage: photoStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1 // Only one file at a time
  }
});

const idCardUpload = multer({
  storage: idCardStorage,
  fileFilter: imageFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1 // Only one file at a time
  }
});

// POST /api/uploads/photo - Upload student photo
router.post('/photo', photoUpload.single('photo'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No File',
        message: 'No photo file uploaded'
      });
    }

    const fileUrl = `/uploads/photos/${req.file.filename}`;
    const publicUrl = `${req.protocol}://${req.get('host')}${fileUrl}`;

    res.json({
      message: 'Photo uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        url: fileUrl,
        publicUrl: publicUrl
      }
    });
  } catch (error) {
    console.error('Error uploading photo:', error);
    res.status(500).json({
      error: 'Upload Error',
      message: 'Failed to upload photo'
    });
  }
});

// POST /api/uploads/id-card - Upload ID card
router.post('/id-card', idCardUpload.single('id_card'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No File',
        message: 'No ID card file uploaded'
      });
    }

    const fileUrl = `/uploads/id-cards/${req.file.filename}`;
    const publicUrl = `${req.protocol}://${req.get('host')}${fileUrl}`;

    res.json({
      message: 'ID card uploaded successfully',
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
        mimetype: req.file.mimetype,
        url: fileUrl,
        publicUrl: publicUrl
      }
    });
  } catch (error) {
    console.error('Error uploading ID card:', error);
    res.status(500).json({
      error: 'Upload Error',
      message: 'Failed to upload ID card'
    });
  }
});

// POST /api/uploads/multiple - Upload both photo and ID card
router.post('/multiple', (req, res) => {
  const upload = multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        if (file.fieldname === 'photo') {
          cb(null, photosDir);
        } else if (file.fieldname === 'id_card') {
          cb(null, idCardsDir);
        } else {
          cb(new Error('Invalid field name'), false);
        }
      },
      filename: (req, file, cb) => {
        const prefix = file.fieldname === 'photo' ? 'photo' : 'idcard';
        const uniqueName = `${prefix}-${uuidv4()}-${Date.now()}${getFileExtension(file.originalname)}`;
        cb(null, uniqueName);
      }
    }),
    fileFilter: imageFilter,
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: 2 // Photo and ID card
    }
  }).fields([
    { name: 'photo', maxCount: 1 },
    { name: 'id_card', maxCount: 1 }
  ]);

  upload(req, res, (err) => {
    try {
      if (err) {
        console.error('Upload error:', err);
        return res.status(400).json({
          error: 'Upload Error',
          message: err.message
        });
      }

      const uploadedFiles = {};

      if (req.files.photo && req.files.photo[0]) {
        const photoFile = req.files.photo[0];
        const photoUrl = `/uploads/photos/${photoFile.filename}`;
        uploadedFiles.photo = {
          filename: photoFile.filename,
          originalName: photoFile.originalname,
          size: photoFile.size,
          mimetype: photoFile.mimetype,
          url: photoUrl,
          publicUrl: `${req.protocol}://${req.get('host')}${photoUrl}`
        };
      }

      if (req.files.id_card && req.files.id_card[0]) {
        const idCardFile = req.files.id_card[0];
        const idCardUrl = `/uploads/id-cards/${idCardFile.filename}`;
        uploadedFiles.id_card = {
          filename: idCardFile.filename,
          originalName: idCardFile.originalname,
          size: idCardFile.size,
          mimetype: idCardFile.mimetype,
          url: idCardUrl,
          publicUrl: `${req.protocol}://${req.get('host')}${idCardUrl}`
        };
      }

      if (Object.keys(uploadedFiles).length === 0) {
        return res.status(400).json({
          error: 'No Files',
          message: 'No files uploaded'
        });
      }

      res.json({
        message: 'Files uploaded successfully',
        data: uploadedFiles
      });
    } catch (error) {
      console.error('Error in multiple upload:', error);
      res.status(500).json({
        error: 'Upload Error',
        message: 'Failed to upload files'
      });
    }
  });
});

// DELETE /api/uploads/photo/:filename - Delete a photo
router.delete('/photo/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = join(photosDir, filename);

    if (!existsSync(filePath)) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'Photo file not found'
      });
    }

    unlinkSync(filePath);

    res.json({
      message: 'Photo deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting photo:', error);
    res.status(500).json({
      error: 'Delete Error',
      message: 'Failed to delete photo'
    });
  }
});

// DELETE /api/uploads/id-card/:filename - Delete an ID card
router.delete('/id-card/:filename', (req, res) => {
  try {
    const { filename } = req.params;
    const filePath = join(idCardsDir, filename);

    if (!existsSync(filePath)) {
      return res.status(404).json({
        error: 'Not Found',
        message: 'ID card file not found'
      });
    }

    unlinkSync(filePath);

    res.json({
      message: 'ID card deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting ID card:', error);
    res.status(500).json({
      error: 'Delete Error',
      message: 'Failed to delete ID card'
    });
  }
});

// Error handling middleware for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        error: 'File Too Large',
        message: 'File size must be less than 5MB'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: 'Invalid Field',
        message: 'Invalid file field name'
      });
    }
    return res.status(400).json({
      error: 'Upload Error',
      message: error.message
    });
  }

  if (error.message.includes('Only')) {
    return res.status(400).json({
      error: 'Invalid File Type',
      message: error.message
    });
  }

  next(error);
});

export default router;