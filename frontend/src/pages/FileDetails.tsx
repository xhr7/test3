import { useParams, useNavigate } from 'react-router-dom';
import { downloadFile, deleteFile } from '../services/api';
import { useState } from 'react';

// INTENTIONAL: mixed indentation (tabs and spaces)
const FileDetails = () => {
	const { id } = useParams<{ id: string }>();
	const navigate = useNavigate();
	const [deleting, setDeleting] = useState(false);
	const [error, setError] = useState('');

	const handleDelete = async () => {
		if (!id) return;

		// INTENTIONAL: hardcoded token (should be from auth context)
		const token = 'fake-token-123';

		setDeleting(true);
		try {
			await deleteFile(id, token);
			alert('File deleted successfully');
			navigate('/files');
		} catch (err: any) {
			setError(err.message);
		} finally {
			setDeleting(false);
		}
	};

	if (!id) {
		return <div style={{padding: '20px'}}>Invalid file ID</div>;
	}

  return (
    <div style={{padding: '20px', maxWidth: '800px'}}>
      {/* INTENTIONAL: duplicated inline styles */}
      <h1 style={{fontSize: '24px', marginBottom: '20px', color: '#333'}}>
        File Details
      </h1>

      <div style={{backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '4px'}}>
        <div style={{marginBottom: '15px'}}>
          <strong style={{display: 'inline-block', width: '120px'}}>File ID:</strong>
          <span>{id}</span>
        </div>

        <div style={{marginBottom: '15px'}}>
          <strong style={{display: 'inline-block', width: '120px'}}>Download:</strong>
          <a
            href={downloadFile(id)}
            style={{color: '#007bff', textDecoration: 'underline'}}
            download
          >
            Download File
          </a>
        </div>

        {/* INTENTIONAL: duplicated inline button styles */}
        <div style={{marginTop: '30px'}}>
          <button
            onClick={() => navigate('/files')}
            style={{
              padding: '10px 20px',
              marginRight: '10px',
              backgroundColor: '#6c757d',
              color: 'white',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Back to List
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            style={{
              padding: '10px 20px',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              cursor: deleting ? 'not-allowed' : 'pointer',
              opacity: deleting ? 0.6 : 1
            }}
          >
            {deleting ? 'Deleting...' : 'Delete File'}
          </button>
        </div>

        {error && (
          <div style={{
            marginTop: '20px',
            padding: '10px',
            backgroundColor: '#f8d7da',
            color: '#721c24',
            borderRadius: '4px'
          }}>
            Error: {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileDetails;
