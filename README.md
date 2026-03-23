# 📚 BookStore - Online Book Management System

A full-stack online book management system built with Node.js, Express, MongoDB, and React.

## Features

- **Book CRUD** — Create, read, update, and delete books

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [MongoDB](https://www.mongodb.com/) (local or Atlas cloud)

## Project Structure

```
bookstore/
├── backend/                # Backend API (Express)
│   ├── src/                # Business logic, routes, models
│   ├── logs/               # Application logs
│   ├── package.json
│   └── .env
├── frontend/               # React SPA (Vite)
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── docs/                   # Architecture documentation
├── docker-compose.yml      # Multi-container orchestration
├── Dockerfile              # Monorepo build and serve stage
└── package.json            # Root workspace orchestrator
```

## Quick Start

### 1. Clone & Install

```bash
git clone <repository-url>
cd bookstore

# Installs dependencies for both frontend and backend
npm run install:all
```

### 2. Configure Environment

Create a `.env` file inside the `backend/` folder:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/bookstore
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=24h
NODE_ENV=development
```

### 3. Start MongoDB

Make sure MongoDB is running locally, or use a MongoDB Atlas connection string in `MONGO_URI`.

### 4. Run the Application

You can run the application either locally using Node.js or using Docker.

#### Option A: Running locally (Node.js)
We have a unified command that starts both the backend API and the React frontend concurrently:
```bash
npm run dev
```
- App runs on: http://localhost:5000
- Swagger docs at: http://localhost:5000/api-docs

#### Option B: Running with Docker
To run the production build:
```bash
docker-compose up -d
```
- The app will be available at: http://localhost:5000
- Swagger docs at: http://localhost:5000/api-docs

To stop the containers:
```bash
docker-compose down
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |

### Books
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/books` | No | List books (paginated, filterable) |
| GET | `/api/books/:id` | No | Get book details |
| POST | `/api/books` | ✅ | Create book |
| PUT | `/api/books/:id` | ✅ | Update book |
| DELETE | `/api/books/:id` | ✅ | Delete book |

### Loans & Reservations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/loans/reserve/:bookId` | ✅ | Reserve/loan a book |
| POST | `/api/loans/return/:loanId` | ✅ | Return a book |
| GET | `/api/loans` | ✅ | List user's loans |
| GET | `/api/loans/all` | ✅ | List all loans |

### Query Parameters (GET /api/books)
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 10)
- `search` — Search title or author
- `title` — Filter by title
- `author` — Filter by author
- `status` — Filter by status (`available` or `reserved`)
- `year` — Filter by year
- `sortBy` — Sort field (default: `createdAt`)
- `order` — Sort direction: `asc` or `desc`

## Architecture

# Architecture & Design Patterns

## System Overview

The BookStore system follows a **Layered Architecture** pattern, separating concerns across well-defined layers to promote maintainability, testability, and scalability.

```
┌─────────────────────────────────────────────────────┐
│                   Client (React SPA)                │
│  ┌─────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │  Pages  │──│Components│──│  AuthContext/API   │  │
│  └─────────┘  └──────────┘  └───────────────────┘  │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP / REST
┌──────────────────────┴──────────────────────────────┐
│                 API Server (Express)                │
│  ┌──────────┐  ┌────────────┐  ┌──────────────┐    │
│  │  Routes  │→ │Controllers │→ │   Services   │    │
│  └──────────┘  └────────────┘  └──────┬───────┘    │
│       ↑                               │            │
│  ┌────┴─────┐                  ┌──────┴───────┐    │
│  │Middleware│                  │    Models     │    │
│  │(Auth/Err)│                  │  (Mongoose)   │    │
│  └──────────┘                  └──────┬───────┘    │
└──────────────────────┬────────────────┘            │
                       │                              │
              ┌────────┴─────────┐                    │
              │    MongoDB       │                    │
              └──────────────────┘                    │
```

## Design Patterns Used

### 1. MVC (Model-View-Controller)
The API follows MVC, adapted for REST APIs:
- **Model**: Mongoose schemas define data structure and validation
- **Controller**: HTTP request/response handling, input sanitization
- **View**: JSON responses (no server-side rendering)

### 2. Service Layer Pattern
Business logic is isolated in service classes (`auth.service.js`, `book.service.js`, `loan.service.js`), keeping controllers thin. Services:
- Encapsulate complex operations
- Handle error throwing with appropriate status codes
- Log critical operations via Winston

### 3. Repository Pattern (via Mongoose)
Mongoose models act as the data access layer, abstracting database queries behind a consistent API (`find`, `create`, `findByIdAndUpdate`, etc.).

### 4. Middleware Pattern (Chain of Responsibility)
Express middleware chain handles cross-cutting concerns:
- **CORS Middleware** — Cross-origin request handling
- **Auth Middleware** — JWT verification and user injection
- **Error Middleware** — Centralized error handling with type-specific responses
- **Request Logger** — Logs every incoming request

### 5. Singleton Pattern
Service instances are exported as singletons (`module.exports = new BookService()`), ensuring a single instance manages all operations.

### 6. Interceptor Pattern (Frontend)
Axios interceptors handle:
- **Request**: Automatically attach JWT token to outgoing requests
- **Response**: Redirect to login on 401 responses

### 7. Context Provider Pattern (Frontend)
React Context API manages auth state globally, avoiding prop drilling and centralizing authentication logic.

## Data Model

```
┌─────────────────────┐
│        User         │
├─────────────────────┤
│ _id: ObjectId       │
│ username: String    │──┐
│ password: String    │  │
│ role: String        │  │
│ createdAt: Date     │  │
│ updatedAt: Date     │  │
└─────────────────────┘  │
                         │
┌─────────────────────┐  │  ┌─────────────────────┐
│        Book         │  │  │        Loan         │
├─────────────────────┤  │  ├─────────────────────┤
│ _id: ObjectId       │──┼──│ book: ObjectId (ref) │
│ title: String       │  └──│ user: ObjectId (ref) │
│ author: String      │     │ type: String         │
│ year: Number        │     │ status: String       │
│ status: String      │     │ loanDate: Date       │
│ createdAt: Date     │     │ returnDate: Date     │
│ updatedAt: Date     │     │ createdAt: Date      │
└─────────────────────┘     └──────────────────────┘
```

### Relationships
- **Loan** references both **Book** and **User** via ObjectId
- When a book is reserved/loaned, its `status` changes to `reserved`
- When returned, the book `status` reverts to `available`

## Request Flow

```
Client Request
     │
     ▼
  Express Router (matches route)
     │
     ▼
  Auth Middleware (if protected route)
     │ ✓ Valid JWT → attach user to req
     │ ✗ Invalid/missing → 401 response
     ▼
  Controller (validate input, call service)
     │
     ▼
  Service (business logic, model operations)
     │
     ▼
  Mongoose Model (database query)
     │
     ▼
  MongoDB (data storage)
     │
     ▼
  Response back through the chain
```

## Security Measures

- **Password Hashing**: bcrypt with salt rounds for secure storage
- **JWT Tokens**: Signed tokens with configurable expiration
- **Protected Routes**: Middleware blocks unauthenticated write operations
- **Input Validation**: Mongoose schema validation on all models
- **Password Stripping**: User model removes password from JSON output
- **CORS**: Configured for cross-origin frontend access

## Logging Strategy

Winston logger with two transports:
- **Console**: All levels, colorized output for development
- **File**: Error-only log (`logs/error.log`) and combined log (`logs/combined.log`)

Logged events:
- All incoming HTTP requests
- Authentication attempts (success/failure)
- Book CRUD operations
- Loan/reservation operations
- Database connection events
- Errors with stack traces

## Frontend Architecture

```
src/
├── api/
│   └── client.js          # Axios instance with interceptors
├── components/
│   ├── Navbar.jsx          # Navigation with auth awareness
│   ├── ProtectedRoute.jsx  # Route guard for auth
│   └── BookFormModal.jsx   # Reusable create/edit form
├── context/
│   └── AuthContext.jsx     # Global auth state
├── pages/
│   ├── LoginPage.jsx       # Auth page (login/register)
│   ├── BooksPage.jsx       # Main book list with CRUD
│   ├── BookDetailPage.jsx  # Single book view
│   └── LoansPage.jsx       # Loan management
├── App.jsx                 # Router + providers
├── main.jsx                # Entry point
└── index.css               # Design system
```

The frontend follows a **component-based** architecture with:
- **Pages**: Full-page views connected to routes
- **Components**: Reusable UI elements
- **Context**: Shared state management (auth)
- **API Layer**: Centralized HTTP communication

## License

ISC
