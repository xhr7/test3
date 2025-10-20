import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Upload from './pages/Upload'
import FileList from './pages/FileList'
import FileDetails from './pages/FileDetails'

// INTENTIONAL: minimal styling, no proper layout
function App() {
  return (
    <BrowserRouter>
      <div>
        <nav style={{
          backgroundColor: '#333',
          padding: '15px',
          marginBottom: '20px'
        }}>
          <Link
            to="/"
            style={{
              color: 'white',
              marginRight: '20px',
              textDecoration: 'none'
            }}
          >
            Upload
          </Link>
          <Link
            to="/files"
            style={{
              color: 'white',
              textDecoration: 'none'
            }}
          >
            Files
          </Link>
        </nav>

        <Routes>
          <Route path="/" element={<Upload />} />
          <Route path="/files" element={<FileList />} />
          <Route path="/files/:id" element={<FileDetails />} />
          {/* INTENTIONAL: missing 404 route */}
        </Routes>
      </div>
    </BrowserRouter>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
