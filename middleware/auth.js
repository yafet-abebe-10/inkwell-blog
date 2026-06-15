// Redirect to login if user is not authenticated
function ensureAuthenticated(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  req.flash('error', 'Please log in to access that page.');
  res.redirect('/auth/login');
}

// Redirect home if user is already logged in
function ensureGuest(req, res, next) {
  if (req.session && req.session.userId) {
    return res.redirect('/');
  }
  next();
}

module.exports = { ensureAuthenticated, ensureGuest };
