require('dotenv').config();

const express        = require('express');
const path           = require('path');
const session        = require('express-session');
const flash          = require('connect-flash');
const methodOverride = require('method-override');
const ejsLayouts     = require('express-ejs-layouts');

const postRoutes = require('./routes/posts');
const authRoutes = require('./routes/auth');

const app = express();

// ── View Engine ─────────────────────────────────────────────
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(ejsLayouts);
app.set('layout', 'partials/layout');

// ── Static Assets ───────────────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── Body Parsing ────────────────────────────────────────────
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ── Method Override (for PUT/DELETE in HTML forms) ──────────
app.use(methodOverride('_method'));

// ── Sessions ────────────────────────────────────────────────
app.use(session({
  secret: process.env.SESSION_SECRET || 'changeme',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 }, // 1 day
}));

// ── Flash Messages ──────────────────────────────────────────
app.use(flash());

// ── Global Locals (available in all EJS templates) ──────────
app.use((req, res, next) => {
  res.locals.success      = req.flash('success');
  res.locals.error        = req.flash('error');
  res.locals.currentUser  = req.session.userId   || null;
  res.locals.username     = req.session.username || null;
  next();
});

// ── Routes ──────────────────────────────────────────────────
app.use('/', postRoutes);
app.use('/auth', authRoutes);

// ── 404 Handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).render('error', { title: '404 — Page Not Found', message: 'The page you are looking for does not exist.' });
});

// ── Global Error Handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', { title: 'Server Error', message: 'Something went wrong on our end.' });
});

// ── Start Server ────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
