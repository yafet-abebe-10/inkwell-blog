const express = require('express');
const router  = express.Router();
const auth    = require('../controllers/authController');
const { ensureGuest } = require('../middleware/auth');

router.get('/register', ensureGuest, auth.getRegister);
router.post('/register', ensureGuest, auth.postRegister);
router.get('/login',    ensureGuest, auth.getLogin);
router.post('/login',   ensureGuest, auth.postLogin);
router.post('/logout',  auth.logout);

module.exports = router;
