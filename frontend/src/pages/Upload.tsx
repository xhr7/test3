import { useState } from 'react';
import { uploadFile } from '../services/api';

// INTENTIONAL: duplicated inline styles, poor formatting
const Upload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [claimedSize, setClaimedSize] = useState('');
  const [ownerId, setOwnerId] = useState('');
  const [message, setMessage] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      setMessage('Please select a file');
      return;
    }

    try {
      // INTENTIONAL: uncontrolled input values passed directly
      const result = await uploadFile(file, claimedSize, ownerId);

      setMessage(`File uploaded: ${result.originalName}`);

      // INTENTIONAL: optimistic update without revalidation
      // Adding to local state without fetching fresh data from server
      setUploadedFiles([...uploadedFiles, result]);

      // Reset form
      setFile(null);
      setClaimedSize('');
      setOwnerId('');
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px' }}>
      <h1 style={{ color: '#333', fontSize: '24px' }}>Upload File</h1>

      {/* INTENTIONAL: duplicated inline styles */}
      <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Select File:
          </label>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            style={{ padding: '8px', border: '1px solid #ccc' }}
          />
        </div>

        {/* INTENTIONAL: uncontrolled inputs for metadata manipulation */}
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Claimed Size (optional):
          </label>
          <input
            type="text"
            value={claimedSize}
            onChange={(e) => setClaimedSize(e.target.value)}
            placeholder="e.g., 9999999"
            style={{ padding: '8px', border: '1px solid #ccc', width: '100%' }}
          />
          <small style={{color: '#666'}}>Override reported file size</small>
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Owner ID (optional):
          </label>
          <input
            type="text"
            value={ownerId}
            onChange={(e) => setOwnerId(e.target.value)}
            placeholder="e.g., user123"
            style={{ padding: '8px', border: '1px solid #ccc', width: '100%' }}
          />
        </div>

        {/* INTENTIONAL: duplicated inline styles */}
        <button
          type="submit"
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Upload
        </button>
      </form>

      {message && (
        <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f0f0f0' }}>
          {message}
        </div>
      )}

      {/* INTENTIONAL: display optimistically added files */}
      {uploadedFiles.length > 0 && (
        <div style={{marginTop: '30px'}}>
          <h3>Recently Uploaded:</h3>
          <ul>
            {uploadedFiles.map((f, idx) => (
              <li key={idx} style={{marginBottom: '10px'}}>
                {f.originalName} - {f.size} bytes
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Upload;
