# Event Management Platform Backend

A Node.js backend system for managing virtual events, users, and registrations using in-memory data structures.

## Features

- **User Authentication**: Register and Login using JWT and Bcrypt.
- **Event Management**: Create, Read, Update, and Delete events (Organizers only).
- **Registration**: Users can register for events and receive email notifications.
- **In-Memory Storage**: fast and simple data management without external database dependencies.

## Prerequisites

- Node.js (v14 or higher)
- npm

## Setup & Installation

1. Clone the repository or navigate to the project directory.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file (optional, defaults provided in code):
   ```
   PORT=3000
   JWT_SECRET=your_secret_key
   ```
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication

- `POST /register`: Register a new user.
  - Body: `{ "username": "...", "password": "...", "role": "organizer/attendee" }`
- `POST /login`: Login user.
  - Body: `{ "username": "...", "password": "..." }`

### Events

- `GET /events`: List all events (Authenticated).
- `POST /events`: Create a new event (Organizer only).
  - Body: `{ "title": "...", "description": "...", "date": "...", "time": "..." }`
- `PUT /events/:id`: Update an event (Organizer only).
- `DELETE /events/:id`: Delete an event (Organizer only).
- `POST /events/:id/register`: Register for an event (Authenticated).

## Testing

Run the test suite:
```bash
npm test
```
*Note: Uses simple mock e-mail service validation.*
