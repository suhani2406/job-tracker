# Job Board – Saved Jobs Feature

## Overview
Added a Saved Jobs feature to a simple job board application. Users can save jobs they are interested in, view their saved jobs, and remove them whenever they want.

## Features
- Save jobs directly from the job listings.
- View all saved jobs in a separate section.
- Remove jobs from the saved list.
- Prevent duplicate saved jobs.
- Return a clear error for invalid job IDs.
- Persist saved jobs using a server-side JSON file.
- REST API endpoints for managing saved jobs.

## Tech Stack
- Node.js
- JavaScript
- HTML and CSS
- JSON file storage
- Node.js built-in test runner

## Getting Started

**Requirements:** Node.js 20 or newer.

1. Clone the repository:
   ```bash
   git clone YOUR_GITHUB_REPOSITORY_URL
   ```
2. Open the project directory:
   ```bash
   cd software
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open http://localhost:3000 in your browser.

## Running Tests

```bash
npm test
```

Tests use Node.js's built-in test runner. No external packages are required.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/saved` | Retrieve saved jobs |
| POST | `/api/saved` | Save a job |
| DELETE | `/api/saved/:jobId` | Remove a saved job |

## Technical Decision

I used a JSON file for storing saved jobs instead of introducing a database. This keeps the application lightweight, avoids additional dependencies, and provides persistence across server restarts.

## Future Improvements
- Add user-specific saved job lists.
- Add filters and sorting for saved jobs.
- Improve error handling and user feedback.
- Add database support if the application grows.

## AI Assistance

AI tools were used to assist with implementation and debugging of parts of the Saved Jobs feature, including API logic, frontend integration, and tests. I reviewed the implementation, ran the application, and tested the required functionality.
