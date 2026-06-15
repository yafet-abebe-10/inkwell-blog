# Inkwell — Blog Platform

A full-stack, server-side rendered blog platform built with **Node.js**, **Express.js**, **EJS**, and **PostgreSQL**.

---

## Group Members

| Name | GitHub | Role |
|------|--------|------|
| Eyob Tesfaye | [Eyobdebol](https://github.com/Eyobdebol) | Backend development, database design, auth, sessions, middleware, routing |
| Yafet Abebe | [yafet-abebe-10](https://github.com/yafet-abebe-10) | Frontend/UI, EJS templates, CSS design, documentation |

---

## Features

- **User Authentication** — Register, login, and logout with hashed passwords (bcryptjs)
- **Create Posts** — Write and publish blog posts with a title, excerpt, category, and body
- **Read Posts** — Browse all published posts on the homepage; filter by category
- **Update Posts** — Edit your own posts via a dedicated edit form
- **Delete Posts** — Remove your own posts (with confirmation)
- **Comments** — Authenticated users can comment on posts; authors can delete their own comments
- **Dashboard** — Per-user view of all posts with status (Published / Draft), comment count, and quick actions
- **EJS Partials** — Shared layout, navbar, footer, and flash messages via `express-ejs-layouts`
- **Flash Messages** — Success/error feedback on every user action
- **Category Filtering** — Posts filterable by category on the homepage
- **Method Override** — PUT and DELETE via HTML forms using `method-override`
- **Responsive UI** — Clean editorial design that works on mobile and desktop

---

## Technologies Used

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js |
| Framework | Express.js |
| Templating | EJS + express-ejs-layouts |
| Database | PostgreSQL |
| Auth | bcryptjs, express-session |
| Forms | method-override, connect-flash |
| Dev | nodemon, dotenv |

---

## Project Structure

```
inkwell-blog/
├── app.js                    # Express app entry point
├── package.json
├── .env.example              # Environment variable template
├── db/
│   ├── pool.js               # PostgreSQL connection pool
│   ├── schema.sql            # Database schema + categories
│   └── seed_users.js         # Seed users, posts, and comments
├── middleware/
│   └── auth.js               # ensureAuthenticated / ensureGuest
├── controllers/
│   ├── authController.js     # Register, login, logout
│   ├── postController.js     # Full CRUD for posts + dashboard
│   └── commentController.js  # Create and delete comments
├── routes/
│   ├── auth.js               # /auth/* routes
│   └── posts.js              # /, /posts/*, /dashboard, /comments/*
├── views/
│   ├── partials/
│   │   ├── layout.ejs        # Master layout (express-ejs-layouts)
│   │   ├── navbar.ejs        # Navigation bar partial
│   │   ├── footer.ejs        # Footer partial
│   │   └── flash.ejs         # Flash message partial
│   ├── posts/
│   ├── auth/
│   └── error.ejs
├── public/css/style.css
└── docs/
    └── Inkwell_Project_Report.docx
```

---

## Installation Steps

### 1. Clone the Repository

```bash
git clone https://github.com/yafet-abebe-10/inkwell-blog.git
cd inkwell-blog
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

**Mac/Linux:**

```bash
cp .env.example .env
```

**Windows (PowerShell):**

```powershell
copy .env.example .env
```

Open `.env` and fill in your PostgreSQL credentials and a session secret:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password_here
DB_NAME=blogdb
SESSION_SECRET=some_long_random_string
```

### 4. Create the Database

```bash
psql -U postgres -c "CREATE DATABASE blogdb;"
```

**Windows** (if `psql` is not on PATH, adjust the PostgreSQL version folder):

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE blogdb;"
```

### 5. Run the Schema (creates tables and categories)

```bash
psql -U postgres -d blogdb -f db/schema.sql
```

**Windows:**

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d blogdb -f db/schema.sql
```

### 6. Seed Users and Sample Data

```bash
node db/seed_users.js
```

### 7. Start the Server

```bash
# Production
npm start

# Development (auto-restart on changes)
npm run dev
```

### 8. Open in Browser

Visit **http://localhost:3000**

**Seeded test accounts** (password: `password123`):

- `admin@blog.com`
- `jane@blog.com`

---

## GitHub Repository

https://github.com/yafet-abebe-10/inkwell-blog

---

## Research Component — EJS Partials

This project uses **`express-ejs-layouts`** to implement a shared master layout (`views/partials/layout.ejs`) that wraps every page. Individual EJS files only define the unique content for each page — the layout injects them via `<%- body %>`. Additionally, the layout uses `<%- include('navbar') %>`, `<%- include('flash') %>`, and `<%- include('footer') %>` to compose reusable partials. This technique was researched and implemented independently beyond classroom instruction.

---

## Database Schema

```
users        — id, username, email, password, bio, created_at
categories   — id, name, slug
posts        — id, title, slug, content, excerpt, category_id, author_id, published, created_at, updated_at
comments     — id, body, post_id, author_id, created_at
```
