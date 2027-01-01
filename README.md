# Task Management API

A RESTful Task Management API built with **Node.js, Express.js, PostgreSQL, and Prisma ORM**. The API provides user authentication and allows authenticated users to manage their own tasks securely.

## Features

- User registration and login.
- JWT-based authentication.
- Secure password requirements.
- Create, read, update, and delete tasks (CRUD).
- User-specific task management.
- PostgreSQL database integration.
- Database migrations using Prisma.

## Technologies Used

- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JSON Web Tokens (JWT)
- JavaScript

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js and npm
- PostgreSQL

### 1. Clone the Repository

```bash
git clone https://github.com/Salah-Aldeen-Ibrahem/Task_Management-nodejs.git
cd Task_Management-nodejs
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
copy .env.example .env
```

Configure the required environment variables in `.env`:

- `DATABASE_URL`: PostgreSQL connection string.
- `JWT_SECRET`: A random secret of at least 32 bytes.

You can generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Important:** Never commit your `.env` file or expose your JWT secret.

### 4. Apply Database Migrations

```bash
npx prisma migrate deploy
```

### 5. Start the Server

```bash
npm run go
```

The server validates the JWT secret and connects to PostgreSQL before starting to listen for requests.

## API Documentation

### Authentication

Authentication endpoints are public and do not require a JWT.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new account |
| POST | `/api/auth/login` | Log in to an existing account |

**Registration requirements:**
- Provide an email address.
- Password must contain at least 12 characters.

Both registration and login return a JWT valid for **one hour**.

### Authorization

Task endpoints require authentication.

Include the JWT in the request header:

```http
Authorization: Bearer <token>
```

### Task Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve the authenticated user's tasks |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/tasks/:id` | Retrieve a specific task |
| PATCH | `/api/tasks/:id` | Update supplied task fields |
| PUT | `/api/tasks/:id` | Update supplied task fields |
| DELETE | `/api/tasks/:id` | Delete a specific task |

**Authorization and Data Ownership**

Users can only access and manage their own tasks. Requests involving tasks belonging to other users are excluded from the authenticated user's task queries.

Tasks created before user accounts were introduced have no owner and are intentionally excluded from authenticated task queries.

## Database

The application uses **PostgreSQL** as its relational database and **Prisma ORM** for database access and migrations.

Apply migrations before starting the server:

```bash
npx prisma migrate deploy
```

## Security

- JWT-based authentication.
- Passwords must be at least 12 characters long.
- JWT secret must be at least 32 bytes.
- Authenticated task operations are restricted to the task owner.
- Environment variables are used for sensitive configuration.

## Author

**Salah Aldeen Ibrahem Eid**

[GitHub Profile](https://github.com/Salah-Aldeen-Ibrahem)