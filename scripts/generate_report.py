"""Generate Inkwell project report as Word document."""
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'Inkwell_Project_Report.docx')

def heading(doc, text, level=1):
    doc.add_heading(text, level=level)

def para(doc, text, bold=False):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = bold
    return p

def bullet(doc, text):
    doc.add_paragraph(text, style='List Bullet')

def main():
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    doc = Document()

    title = doc.add_heading('Inkwell — Blog Platform', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    doc.add_paragraph('Group Assignment: Node.js + Express + EJS Mini Application')
    doc.add_paragraph('Course Project Documentation')
    doc.add_paragraph('')

    heading(doc, '1. Group Members')
    bullet(doc, 'Eyob Tesfaye (GitHub: Eyobdebol) — Backend, database, auth, middleware, routing')
    bullet(doc, 'Yafet Abebe (GitHub: yafet-abebe-10) — Frontend/UI, EJS templates, CSS, documentation')

    heading(doc, '2. Project Overview')
    para(doc, 'Inkwell is a server-side rendered (SSR) blog platform. Authenticated users can create, edit, and delete posts, comment on articles, and manage their content through a personal dashboard. Visitors can browse published posts and filter by category.')

    heading(doc, '3. Technologies Used')
    for item in [
        'Node.js — JavaScript runtime',
        'Express.js — Web framework and routing',
        'EJS — Server-side HTML templating',
        'express-ejs-layouts — Shared layout and partial reuse',
        'PostgreSQL — Relational database',
        'bcryptjs — Password hashing',
        'express-session — User sessions',
        'connect-flash — Flash messages',
        'method-override — PUT/DELETE from HTML forms',
        'dotenv — Environment configuration',
    ]:
        bullet(doc, item)

    heading(doc, '4. Features Implemented')
    for item in [
        'User registration, login, and logout',
        'Full CRUD for blog posts (create, read, update, delete)',
        'Category filtering on the homepage',
        'Comments on posts (create and delete own comments)',
        'User dashboard with post status and comment counts',
        'Flash messages for user feedback',
        'Responsive editorial UI',
    ]:
        bullet(doc, item)

    heading(doc, '5. Architecture')
    para(doc, 'The application follows a layered MVC-style structure:')
    bullet(doc, 'Routes (routes/) — Define HTTP endpoints and apply middleware')
    bullet(doc, 'Controllers (controllers/) — Business logic and PostgreSQL queries')
    bullet(doc, 'Views (views/) — EJS templates rendered with dynamic data')
    bullet(doc, 'Middleware (middleware/) — Authentication guards (ensureAuthenticated, ensureGuest)')
    bullet(doc, 'Database (db/) — Connection pool, schema, and seed scripts')
    para(doc, 'Request flow: Browser → Express route → Controller → PostgreSQL → EJS view → HTML response')

    heading(doc, '6. Database Design')
    para(doc, 'Four related tables:')
    bullet(doc, 'users — Accounts with hashed passwords and profile bio')
    bullet(doc, 'categories — Post categories (Technology, Travel, Food, etc.)')
    bullet(doc, 'posts — Blog articles linked to author and category')
    bullet(doc, 'comments — User comments linked to posts and authors')
    para(doc, 'Foreign keys enforce referential integrity. Indexes on slug, author_id, category_id, and post_id improve query performance.')

    heading(doc, '7. Research Component — EJS Partials and Layout Reuse')
    para(doc, 'Beyond classroom coverage, we researched and implemented express-ejs-layouts. A master layout (views/partials/layout.ejs) wraps every page using <%- body %>. Reusable partials — navbar, footer, and flash — are included with <%- include(...) %>. Each page template only defines its unique content, reducing duplication and keeping the UI consistent.')

    heading(doc, '8. Individual Contributions')
    heading(doc, 'Eyob Tesfaye', level=2)
    for item in [
        'Express server setup (app.js)',
        'Route definitions and middleware chain',
        'Auth, post, and comment controllers',
        'PostgreSQL schema, pool, and seed scripts',
        'Session-based authentication middleware',
    ]:
        bullet(doc, item)

    heading(doc, 'Yafet Abebe', level=2)
    for item in [
        'EJS view templates for posts, auth, and errors',
        'Shared layout and partials (navbar, footer, flash)',
        'CSS styling and responsive layout',
        'README and project documentation',
    ]:
        bullet(doc, item)

    heading(doc, '9. Installation and Testing')
    para(doc, 'See README.md for full steps. Summary: clone repo → npm install → copy .env.example to .env → create blogdb in PostgreSQL → run db/schema.sql → run node db/seed_users.js → npm start → open http://localhost:3000')
    para(doc, 'Test login: admin@blog.com / password123')

    heading(doc, '10. Challenges and Solutions')
    bullet(doc, 'PostgreSQL on Windows — psql not on PATH; used full path to PostgreSQL 18 bin folder')
    bullet(doc, 'PUT/DELETE in HTML forms — used method-override middleware with ?_method=PUT and ?_method=DELETE')
    bullet(doc, 'Password security — bcrypt hashing on registration; comparison on login')
    bullet(doc, 'Layout reuse — researched express-ejs-layouts independently for partials and master layout')

    heading(doc, '11. GitHub Repository')
    para(doc, 'https://github.com/yafet-abebe-10/inkwell-blog')

    doc.save(OUT)
    print(f'Report saved to {os.path.abspath(OUT)}')

if __name__ == '__main__':
    main()
