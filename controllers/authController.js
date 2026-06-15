const bcrypt = require('bcryptjs');
const pool   = require('../db/pool');

// ── GET /auth/register ──────────────────────────────────────
exports.getRegister = (req, res) => {
  res.render('auth/register', { title: 'Create Account' });
};

// ── POST /auth/register ─────────────────────────────────────
exports.postRegister = async (req, res) => {
  const { username, email, password, bio } = req.body;
  try {
    // Check if email/username already exists
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    );
    if (existing.rows.length > 0) {
      req.flash('error', 'Email or username already in use.');
      return res.redirect('/auth/register');
    }

    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (username, email, password, bio)
       VALUES ($1, $2, $3, $4) RETURNING id, username`,
      [username, email, hashed, bio || null]
    );

    req.session.userId   = result.rows[0].id;
    req.session.username = result.rows[0].username;
    req.flash('success', 'Welcome! Your account has been created.');
    res.redirect('/');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Something went wrong. Please try again.');
    res.redirect('/auth/register');
  }
};

// ── GET /auth/login ─────────────────────────────────────────
exports.getLogin = (req, res) => {
  res.render('auth/login', { title: 'Sign In' });
};

// ── POST /auth/login ────────────────────────────────────────
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/auth/login');
    }

    const user  = result.rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/auth/login');
    }

    req.session.userId   = user.id;
    req.session.username = user.username;
    req.flash('success', `Welcome back, ${user.username}!`);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Something went wrong. Please try again.');
    res.redirect('/auth/login');
  }
};

// ── POST /auth/logout ───────────────────────────────────────
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
};
