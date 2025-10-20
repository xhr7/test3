// INTENTIONAL: hardcoded API URL (no environment variable)
const API_BASE_URL = 'http://localhost:3001';

export interface UploadResponse {
  fileId: string;
  url: string;
  size: number;
  originalName: string;
  owner_id?: string;
}

export interface FileListItem {
  file_id: string;
  name: string;
  fileSize: number;
  uploaded: string;
}

// INTENTIONAL: use of any type
export const uploadFile = async (
  file: File,
  claimedSize?: string,
  ownerId?: string
): Promise<any> => {
  const formData = new FormData();
  formData.append('file', file);

  if (claimedSize) {
    formData.append('claimedSize', claimedSize);
  }

  if (ownerId) {
    formData.append('ownerId', ownerId);
  }

  const response = await fetch(`${API_BASE_URL}/api/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Upload failed');
  }

  return response.json();
};

// INTENTIONAL: any return type
export const getFiles = async (): Promise<any[]> => {
  const response = await fetch(`${API_BASE_URL}/api/files`);

  if (!response.ok) {
    throw new Error('Failed to fetch files');
  }

  return response.json();
};

export const downloadFile = (fileId: string): string => {
  // INTENTIONAL: return URL without validation
  return `${API_BASE_URL}/api/files/${fileId}`;
};

export const deleteFile = async (fileId: string, token: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/api/files/${fileId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error('Delete failed');
  }
};
