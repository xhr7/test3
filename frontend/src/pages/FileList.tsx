import { useEffect, useState } from 'react';
import { getFiles, downloadFile } from '../services/api';
import { useNavigate } from 'react-router-dom';

const FileList = () => {
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    try {
      const data = await getFiles();
      setFiles(data);
    } catch (error) {
      console.error('Failed to load files:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{padding: '20px'}}>Loading...</div>;
  }

  return (
    <div style={{padding: '20px'}}>
      <h1 style={{fontSize: '24px', marginBottom: '20px'}}>File List</h1>

      {files.length === 0 ? (
        <p>No files uploaded yet.</p>
      ) : (
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{backgroundColor: '#f0f0f0'}}>
              <th style={{padding: '10px', textAlign: 'left', border: '1px solid #ddd'}}>
                File Name
              </th>
              <th style={{padding: '10px', textAlign: 'left', border: '1px solid #ddd'}}>
                Size
              </th>
              <th style={{padding: '10px', textAlign: 'left', border: '1px solid #ddd'}}>
                Uploaded
              </th>
              <th style={{padding: '10px', textAlign: 'left', border: '1px solid #ddd'}}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {files.map((file, index) => (
              <tr key={index} style={{borderBottom: '1px solid #ddd'}}>
                {/* INTENTIONAL: raw filename rendering - XSS risk if filename contains HTML/JS */}
                <td
                  style={{padding: '10px', border: '1px solid #ddd'}}
                  dangerouslySetInnerHTML={{ __html: file.name }}
                />
                <td style={{padding: '10px', border: '1px solid #ddd'}}>
                  {file.fileSize} bytes
                </td>
                <td style={{padding: '10px', border: '1px solid #ddd'}}>
                  {new Date(file.uploaded).toLocaleString()}
                </td>
                <td style={{padding: '10px', border: '1px solid #ddd'}}>
                  {/* INTENTIONAL: inconsistent property name usage */}
                  <a
                    href={downloadFile(file.file_id)}
                    style={{marginRight: '10px', color: '#007bff'}}
                  >
                    Download
                  </a>
                  <button
                    onClick={() => navigate(`/files/${file.file_id}`)}
                    style={{
                      padding: '5px 10px',
                      backgroundColor: '#28a745',
                      color: 'white',
                      border: 'none',
                      cursor: 'pointer'
                    }}
                  >
                    Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default FileList;
