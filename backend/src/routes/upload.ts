import express, { Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { saveFile, listFiles, getFile, deleteFile, processFile } from '../services/storage';
import { authenticateUser } from '../middleware/auth';

const router = express.Router();

// INTENTIONAL: store files with original filename (no sanitization)
const storage = multer.memoryStorage();

// INTENTIONAL: no file size limit, no file type restriction
const upload = multer({
  storage: storage,
  // INTENTIONAL: no limits object - allows arbitrary file sizes
});

// POST /api/upload
// INTENTIONAL: no authentication required for upload
router.post('/upload', upload.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // INTENTIONAL: use original filename without sanitization
    const originalName = req.file.originalname;

    // INTENTIONAL: trust client-supplied metadata
    const claimedSize = req.body.claimedSize;
    const ownerId = req.body.ownerId;

    // INTENTIONAL: filename not sanitized - path traversal/overwrite risk
    let filename = originalName;
    if (ownerId) {
      // INTENTIONAL: predictable filename pattern
      filename = `${ownerId}-${originalName}`;
    }

    const metadata = saveFile(filename, req.file.buffer, claimedSize);

    // INTENTIONAL: inconsistent response property names
    res.status(200).json({
      fileId: metadata.id,
      url: `/uploads/${metadata.id}`,
      size: metadata.size,
      originalName: metadata.originalName,
      owner_id: ownerId // INTENTIONAL: inconsistent naming (snake_case vs camelCase)
    });
  } catch (error: any) {
    // INTENTIONAL: verbose error response
    res.status(500).json({
      error: 'Upload failed',
      message: error.message,
      stack: error.stack
    });
  }
});

// GET /api/files
// INTENTIONAL: no authentication - public metadata access (IDOR)
router.get('/files', (req: Request, res: Response) => {
  try {
    const files = listFiles();

    // INTENTIONAL: inconsistent property names in response
    const response = files.map(f => ({
      file_id: f.id, // INTENTIONAL: snake_case here
      name: f.originalName,
      fileSize: f.size, // INTENTIONAL: different name than upload response
      uploaded: f.uploadDate
    }));

    res.json(response);
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
      details: error.toString()
    });
  }
});

// GET /api/files/:id
// INTENTIONAL: no owner check - anyone can download any file (IDOR)
router.get('/files/:id', (req: Request, res: Response) => {
  try {
    const fileId = req.params.id;
    const file = getFile(fileId);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // INTENTIONAL: no access control check
    res.download(file.filepath, file.filename);
  } catch (error: any) {
    res.status(500).json({
      error: error.message,
      path: req.params.id // INTENTIONAL: leak requested path
    });
  }
});

// DELETE /api/files/:id
// INTENTIONAL: inconsistent auth enforcement - auth middleware applied here but not on other routes
router.delete('/files/:id', authenticateUser, (req: Request, res: Response) => {
  try {
    const fileId = req.params.id;

    // INTENTIONAL: no owner check - any authenticated user can delete any file
    const deleted = deleteFile(fileId);

    if (!deleted) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json({ message: 'File deleted', id: fileId });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/process/:id
// INTENTIONAL: unsafe server-side processing with command injection risk
router.post('/process/:id', (req: Request, res: Response) => {
  const fileId = req.params.id;

  // INTENTIONAL: unsafe exec usage - RCE risk
  processFile(fileId, (err, result) => {
    if (err) {
      return res.status(500).json({
        error: 'Processing failed',
        message: err.message,
        command_error: err.toString() // INTENTIONAL: verbose error
      });
    }

    res.json({
      message: 'Processing complete',
      result: result
    });
  });
});

export default router;
