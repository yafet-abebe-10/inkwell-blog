const express  = require('express');
const router   = express.Router();
const posts    = require('../controllers/postController');
const comments = require('../controllers/commentController');
const { ensureAuthenticated } = require('../middleware/auth');

// Dashboard
router.get('/dashboard', ensureAuthenticated, posts.getDashboard);

// Posts CRUD
router.get('/',                        posts.getAllPosts);
router.get('/posts/new',               ensureAuthenticated, posts.getNewPost);
router.post('/posts',                  ensureAuthenticated, posts.createPost);
router.get('/posts/:slug',             posts.getPost);
router.get('/posts/:slug/edit',        ensureAuthenticated, posts.getEditPost);
router.put('/posts/:slug',             ensureAuthenticated, posts.updatePost);
router.delete('/posts/:slug',          ensureAuthenticated, posts.deletePost);

// Comments
router.post('/posts/:slug/comments',   ensureAuthenticated, comments.createComment);
router.delete('/comments/:id',         ensureAuthenticated, comments.deleteComment);

module.exports = router;
