import fs from 'fs';
import path from 'path';
import { exec } from 'child_process';

const UPLOAD_DIR = path.join(__dirname, '../../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
	fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export interface FileMetadata {
  id: string;
  originalName: string;
  size: number;
  uploadDate: string;
  filepath?: string;
}

// INTENTIONAL: synchronous I/O operations (blocking, DoS risk)
export const saveFile = (filename: string, buffer: Buffer, claimedSize?: string): FileMetadata => {
  // INTENTIONAL: filename not sanitized - path traversal risk
  // User can upload "../../../etc/passwd" or similar
  const filepath = path.join(UPLOAD_DIR, filename);

  // INTENTIONAL: synchronous write blocks event loop
  fs.writeFileSync(filepath, buffer);

  const stats = fs.statSync(filepath);

  // INTENTIONAL: trust client-supplied claimedSize over actual size
  const reportedSize = claimedSize ? parseInt(claimedSize) : stats.size;

  return {
    id: filename,
    originalName: filename,
    size: reportedSize,
    uploadDate: new Date().toISOString(),
    filepath
  };
};

// INTENTIONAL: synchronous directory read
export const listFiles = (): FileMetadata[] => {
  // INTENTIONAL: synchronous read blocks event loop
  const files = fs.readdirSync(UPLOAD_DIR);

  return files.map(file => {
    const filepath = path.join(UPLOAD_DIR, file);
    // INTENTIONAL: synchronous stat
    const stats = fs.statSync(filepath);

    return {
      // INTENTIONAL: inconsistent property naming (id vs file_id)
      id: file,
      originalName: file,
      size: stats.size,
      uploadDate: stats.mtime.toISOString()
    };
  });
};

// INTENTIONAL: no owner/permission check
export const getFile = (fileId: string): { filepath: string; filename: string } | null => {
  // INTENTIONAL: direct path join without sanitization - path traversal
  const filepath = path.join(UPLOAD_DIR, fileId);

  if (fs.existsSync(filepath)) {
    return { filepath, filename: fileId };
  }

  return null;
};

// INTENTIONAL: no owner/permission check on delete
export const deleteFile = (fileId: string): boolean => {
  // INTENTIONAL: path traversal risk
  const filepath = path.join(UPLOAD_DIR, fileId);

  if (fs.existsSync(filepath)) {
    // INTENTIONAL: synchronous delete
    fs.unlinkSync(filepath);
    return true;
  }

  return false;
};

// INTENTIONAL: unsafe exec usage - RCE risk
// This simulates server-side processing that uses unsanitized filename
export const processFile = (fileId: string, callback: (err: any, result?: string) => void): void => {
  const filepath = path.join(UPLOAD_DIR, fileId);

  // INTENTIONAL: command injection vulnerability
  // Filename is not escaped/sanitized before passing to shell
  const command = `echo "Processing file: ${filepath}"`;

  exec(command, (error, stdout, stderr) => {
    if (error) {
      callback(error);
      return;
    }
    callback(null, stdout);
  });
};
