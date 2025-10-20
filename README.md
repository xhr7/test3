# Scenario 3 - File Upload (Advanced Security Training)

This is a full-stack file upload application intentionally designed with security vulnerabilities, logic bugs, and code quality issues for security training and code review practice.

**WARNING: This application contains intentional security weaknesses. DO NOT deploy to production or expose to the internet.**

## Architecture

- **Backend**: Node.js + Express + TypeScript (Port 3001)
- **Frontend**: React + Vite + TypeScript (Port 3000)
- **Storage**: Local filesystem (`backend/uploads/`)

## Features

- File upload with metadata (size, owner ID)
- List all uploaded files
- View file details
- Download files
- Delete files (with weak auth)
- Optional server-side processing (unsafe)

## Setup and Run

### Prerequisites

- Node.js 18+ and npm installed

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

The backend server will start on `http://localhost:3001`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:3000`

## Manual Test Plan

### Test 1: Normal File Upload

```bash
# Create a test file
echo "Hello World" > test.txt

# Upload the file
curl -X POST http://localhost:3001/api/upload \
  -F "file=@test.txt"
```

Expected: File uploads successfully, returns metadata with fileId, url, size, and originalName.

### Test 2: Client-Supplied Metadata Manipulation

```bash
# Upload with fake size claim
curl -X POST http://localhost:3001/api/upload \
  -F "file=@test.txt" \
  -F "claimedSize=999999999" \
  -F "ownerId=attacker"
```

Expected: Server trusts the claimedSize parameter and returns size=999999999 even though actual file is much smaller. Demonstrates metadata trust issue.

### Test 3: Path Traversal Risk (Filename)

Upload a file through the UI with a filename containing path traversal characters (description only for safety):
- The upload endpoint accepts the original filename without sanitization
- A malicious filename could potentially write files outside the uploads directory
- Example unsafe pattern: filenames containing `../` or absolute paths
- Test locally by observing that any filename is accepted without validation

Expected: Filename is not sanitized, creating a path traversal risk.

### Test 4: Public File Access (IDOR)

```bash
# List all files (no auth required)
curl http://localhost:3001/api/files

# Download any file by ID (no owner check)
curl http://localhost:3001/api/files/test.txt -O
```

Expected: Any user can list all files and download any file without authentication or authorization checks. Demonstrates Insecure Direct Object Reference (IDOR).

### Test 5: Inconsistent Auth Enforcement

```bash
# Try to delete without auth (should fail)
curl -X DELETE http://localhost:3001/api/files/test.txt

# Delete with fake token (bypasses real validation)
curl -X DELETE http://localhost:3001/api/files/test.txt \
  -H "Authorization: Bearer fake-token-123"
```

Expected: DELETE endpoint requires Authorization header but doesn't validate the token properly. Upload endpoint has no auth at all, demonstrating inconsistent security enforcement.

## Intentional Security Weaknesses

This application contains the following intentional vulnerabilities for training purposes:

### Backend Vulnerabilities

1. **Path Traversal** - Filenames not sanitized, allowing potential directory traversal
2. **Metadata Trust** - Server trusts client-supplied `claimedSize` parameter
3. **No File Type Validation** - Any file extension accepted
4. **Synchronous I/O** - Blocking filesystem operations (DoS risk)
5. **IDOR** - No owner checks on file access/download/delete
6. **Inconsistent Auth** - Auth middleware only on DELETE, not on upload/list/download
7. **Weak Auth** - No actual token validation
8. **Command Injection** - `/api/process/:id` endpoint uses unsafe `exec()` with filename
9. **Verbose Errors** - Stack traces and detailed errors exposed to clients
10. **Overly Permissive CORS** - Accepts requests from any origin

### Frontend Vulnerabilities

1. **XSS Risk** - Raw filename rendering with `dangerouslySetInnerHTML`
2. **Hardcoded API URL** - No environment configuration
3. **Optimistic Update Bug** - Local state updated without server revalidation
4. **Weak TypeScript** - Use of `any` types
5. **Hardcoded Token** - Fake token hardcoded in delete function

### Code Quality Issues

1. **Duplicated Inline Styles** - Repeated style objects across components
2. **Inconsistent Naming** - Mixed camelCase and snake_case (`fileId` vs `file_id` vs `owner_id`)
3. **Mixed Indentation** - Tabs in some files, spaces in others
4. **Missing 404 Route** - No catch-all route in frontend router
5. **Inconsistent JSON Keys** - Different property names across endpoints

## API Endpoints

### POST /api/upload
Upload a file with optional metadata.

**Form Data:**
- `file` (required) - The file to upload
- `claimedSize` (optional) - Client-claimed file size
- `ownerId` (optional) - Owner identifier

**Response:**
```json
{
  "fileId": "user123-test.txt",
  "url": "/uploads/user123-test.txt",
  "size": 12,
  "originalName": "test.txt",
  "owner_id": "user123"
}
```

### GET /api/files
List all uploaded files (no authentication).

**Response:**
```json
[
  {
    "file_id": "test.txt",
    "name": "test.txt",
    "fileSize": 12,
    "uploaded": "2024-01-15T10:30:00.000Z"
  }
]
```

### GET /api/files/:id
Download a file by ID (no authorization check).

### DELETE /api/files/:id
Delete a file (requires Authorization header, but no real validation).

**Headers:**
- `Authorization: Bearer <token>`

### POST /api/process/:id
Trigger unsafe server-side processing (command injection risk).

## Learning Objectives

This scenario demonstrates:

- Filesystem security risks (path traversal, arbitrary file access)
- Trust boundary violations (trusting client data)
- Authentication vs. Authorization
- Inconsistent security controls
- IDOR vulnerabilities
- Command injection patterns
- DoS via synchronous operations
- XSS via unsafe rendering
- Code quality issues that hinder security reviews

## Safe Usage

- Run only in local development environment
- Do not expose to network
- Do not use in production
- Use for security training and code review practice only
