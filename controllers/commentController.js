const pool = require('../db/pool');

// ── POST /posts/:slug/comments ───────────────────────────────
exports.createComment = async (req, res) => {
  const { body } = req.body;
  try {
    const postResult = await pool.query('SELECT * FROM posts WHERE slug = $1', [req.params.slug]);
    if (postResult.rows.length === 0) {
      return res.status(404).render('error', { title: '404', message: 'Post not found.' });
    }
    const post = postResult.rows[0];
    await pool.query(
      'INSERT INTO comments (body, post_id, author_id) VALUES ($1, $2, $3)',
      [body, post.id, req.session.userId]
    );
    req.flash('success', 'Comment posted!');
    res.redirect(`/posts/${post.slug}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to post comment.');
    res.redirect(`/posts/${req.params.slug}`);
  }
};

// ── DELETE /comments/:id ─────────────────────────────────────
exports.deleteComment = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT cm.*, p.slug AS post_slug
       FROM comments cm JOIN posts p ON cm.post_id = p.id
       WHERE cm.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      req.flash('error', 'Comment not found.');
      return res.redirect('/');
    }
    const comment = result.rows[0];
    if (comment.author_id !== req.session.userId) {
      req.flash('error', 'You cannot delete this comment.');
      return res.redirect(`/posts/${comment.post_slug}`);
    }
    await pool.query('DELETE FROM comments WHERE id = $1', [req.params.id]);
    req.flash('success', 'Comment deleted.');
    res.redirect(`/posts/${comment.post_slug}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete comment.');
    res.redirect('/');
  }
};
