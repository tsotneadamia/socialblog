# SocialBlog API

A production-ready RESTful backend for a **social media / blog platform** built with Node.js, Express, and PostgreSQL.

---

## Features

| Area | Details |
|---|---|
| **Auth** | Register, login, JWT access + refresh tokens, logout (token revocation) |
| **Posts** | CRUD, slug-based URLs, draft/published/archived states, cover image upload, full-text search, pagination, tag system |
| **Feed** | Personalised feed of posts from followed users |
| **Comments** | Nested one-level replies, per-post pagination |
| **Likes** | Toggle like/unlike on posts |
| **Follows** | Follow / unfollow users, followers & following lists |
| **Tags** | Auto-created on post creation, many-to-many with posts |
| **File uploads** | Avatar & cover image upload via Multer (type + size validated) |
| **Security** | Helmet, CORS, rate limiting, bcrypt password hashing, input validation |
| **Logging** | Winston (structured JSON in production, coloured in dev) |
| **DB** | Sequelize ORM with full migrations and demo seeders |
| **Tests** | Jest unit tests (JWT, pagination) + supertest integration tests |

---

## Tech Stack

- **Runtime** — Node.js 18+
- **Framework** — Express 4
- **Database** — PostgreSQL 14+ via Sequelize 6
- **Auth** — JSON Web Tokens (jsonwebtoken) + bcryptjs
- **Validation** — express-validator
- **Uploads** — Multer
- **Logging** — Winston
- **Testing** — Jest + Supertest
- **Linting** — ESLint

---

## Project Structure

```
socialblog-api/
├── src/
│   ├── app.js                  # Express app factory & server entry
│   ├── config/
│   │   ├── database.js         # Sequelize config (dev / test / prod)
│   │   └── logger.js           # Winston logger
│   ├── controllers/            # Thin HTTP layer — calls services
│   ├── middleware/
│   │   ├── authenticate.js     # JWT auth + optional auth
│   │   ├── errorHandler.js     # Global error handler
│   │   ├── upload.js           # Multer config
│   │   └── validate.js         # express-validator result checker
│   ├── migrations/             # Sequelize migrations (run in order)
│   ├── models/                 # Sequelize model definitions + associations
│   ├── routes/                 # Express routers (v1)
│   ├── seeders/                # Demo data seeders
│   ├── services/               # Business logic (auth, post, user, comment)
│   ├── utils/
│   │   ├── AppError.js         # Custom operational error class
│   │   ├── catchAsync.js       # Async route handler wrapper
│   │   ├── jwt.js              # Token sign/verify helpers
│   │   └── pagination.js       # Pagination helpers
│   └── validators/             # express-validator rule sets
├── tests/
│   ├── setup.js                # Jest environment setup
│   ├── unit/                   # Pure unit tests (no DB)
│   └── integration/            # Supertest HTTP tests
├── uploads/                    # Uploaded files (git-ignored)
├── .env.example
├── .eslintrc.js
├── .sequelizerc
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Installation

```bash
git clone <your-repo-url>
cd socialblog-api
npm install
cp .env.example .env
# Edit .env with your database credentials and JWT secrets
```

### Database setup

```bash
# Create the databases first in psql:
# CREATE DATABASE socialblog_dev;
# CREATE DATABASE socialblog_test;

npm run db:migrate    # run all migrations
npm run db:seed       # load demo data (admin / alice / bob — password: Password1)
```

### Running

```bash
npm run dev     # development with nodemon
npm start       # production
```

### Testing

```bash
npm test                # run all tests
npm run test:coverage   # with coverage report
```

### Linting

```bash
npm run lint
npm run lint:fix
```

---

## API Reference

All endpoints are prefixed with `/api/v1`.

### Auth

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Register a new user |
| POST | `/auth/login` | — | Login and receive tokens |
| POST | `/auth/refresh` | — | Refresh access token |
| POST | `/auth/logout` | ✓ | Revoke refresh token |
| GET | `/auth/me` | ✓ | Get current user |

### Posts

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/posts` | optional | List posts (search, filter, paginate) |
| POST | `/posts` | ✓ | Create a post |
| GET | `/posts/slug/:slug` | optional | Get post by slug (increments views) |
| PATCH | `/posts/:id` | ✓ | Update post (author / admin) |
| DELETE | `/posts/:id` | ✓ | Delete post (author / admin) |
| POST | `/posts/:id/like` | ✓ | Toggle like |
| GET | `/posts/feed` | ✓ | Personalised feed |
| GET | `/posts/:postId/comments` | — | List comments |
| POST | `/posts/:postId/comments` | ✓ | Add comment or reply |

### Users

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/users/:username` | — | Get public profile |
| PATCH | `/users/me/profile` | ✓ | Update own profile / avatar |
| POST | `/users/:username/follow` | ✓ | Toggle follow |
| GET | `/users/:username/followers` | — | List followers |
| GET | `/users/:username/following` | — | List following |

### Comments

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| DELETE | `/comments/:id` | ✓ | Delete comment (author / admin) |

### Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Server health check |

---

## Query Parameters

Most list endpoints accept:

| Param | Default | Description |
|---|---|---|
| `page` | 1 | Page number |
| `limit` | 10 | Items per page (max 100) |
| `search` | — | Full-text search on title / body |
| `authorId` | — | Filter by author UUID |
| `tag` | — | Filter by tag slug |
| `status` | published | Filter by post status |

---

## Environment Variables

See `.env.example` for the full list. Key variables:

```
NODE_ENV=development
PORT=3000
DB_HOST / DB_PORT / DB_NAME / DB_USER / DB_PASSWORD
JWT_SECRET / JWT_EXPIRES_IN
JWT_REFRESH_SECRET / JWT_REFRESH_EXPIRES_IN
UPLOAD_MAX_SIZE_MB=5
```

---

## Error Format

All errors follow a consistent shape:

```json
{
  "status": "fail",
  "message": "An account with that email already exists."
}
```

HTTP status codes used: 200, 201, 204, 400, 401, 403, 404, 409, 422, 429, 500.

---

## License

MIT
