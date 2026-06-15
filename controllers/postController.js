const pool = require('../db/pool');

// Utility: generate a URL-safe slug from a title
function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s\W-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ── GET / — Home: list all published posts ──────────────────
exports.getAllPosts = async (req, res) => {
  try {
    const { category } = req.query;

    let query = `
      SELECT p.*, u.username AS author_name, c.name AS category_name, c.slug AS category_slug
      FROM posts p
      JOIN users u ON p.author_id = u.id
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.published = TRUE
    `;
    const params = [];
    if (category) {
      params.push(category);
      query += ` AND c.slug = $${params.length}`;
    }
    query += ' ORDER BY p.created_at DESC';

    const [postsResult, catsResult] = await Promise.all([
      pool.query(query, params),
      pool.query('SELECT * FROM categories ORDER BY name'),
    ]);

    res.render('posts/index', {
      title: 'Blog',
      posts: postsResult.rows,
      categories: catsResult.rows,
      activeCategory: category || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Failed to load posts.' });
  }
};

// ── GET /posts/new ──────────────────────────────────────────
exports.getNewPost = async (req, res) => {
  const cats = await pool.query('SELECT * FROM categories ORDER BY name');
  res.render('posts/new', { title: 'New Post', categories: cats.rows });
};

// ── POST /posts ─────────────────────────────────────────────
exports.createPost = async (req, res) => {
  const { title, content, excerpt, category_id, published } = req.body;
  const slug = slugify(title) + '-' + Date.now();
  try {
    await pool.query(
      `INSERT INTO posts (title, slug, content, excerpt, category_id, author_id, published)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [title, slug, content, excerpt || null,
       category_id || null, req.session.userId,
       published === 'on']
    );
    req.flash('success', 'Post created successfully!');
    res.redirect('/');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to create post.');
    res.redirect('/posts/new');
  }
};

// ── GET /posts/:slug ─────────────────────────────────────────
exports.getPost = async (req, res) => {
  try {
    const postResult = await pool.query(
      `SELECT p.*, u.username AS author_name, u.bio AS author_bio,
              c.name AS category_name, c.slug AS category_slug
       FROM posts p
       JOIN users u ON p.author_id = u.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.slug = $1`,
      [req.params.slug]
    );
    if (postResult.rows.length === 0) return res.status(404).render('error', { title: '404', message: 'Post not found.' });

    const commentsResult = await pool.query(
      `SELECT cm.*, u.username AS author_name
       FROM comments cm JOIN users u ON cm.author_id = u.id
       WHERE cm.post_id = $1
       ORDER BY cm.created_at ASC`,
      [postResult.rows[0].id]
    );

    res.render('posts/show', {
      title: postResult.rows[0].title,
      post: postResult.rows[0],
      comments: commentsResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Failed to load post.' });
  }
};

// ── GET /posts/:slug/edit ────────────────────────────────────
exports.getEditPost = async (req, res) => {
  try {
    const [postResult, catsResult] = await Promise.all([
      pool.query('SELECT * FROM posts WHERE slug = $1', [req.params.slug]),
      pool.query('SELECT * FROM categories ORDER BY name'),
    ]);
    const post = postResult.rows[0];
    if (!post) return res.status(404).render('error', { title: '404', message: 'Post not found.' });
    if (post.author_id !== req.session.userId) {
      req.flash('error', 'You are not allowed to edit this post.');
      return res.redirect('/');
    }
    res.render('posts/edit', { title: 'Edit Post', post, categories: catsResult.rows });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Failed to load editor.' });
  }
};

// ── PUT /posts/:slug ─────────────────────────────────────────
exports.updatePost = async (req, res) => {
  const { title, content, excerpt, category_id, published } = req.body;
  try {
    const result = await pool.query('SELECT * FROM posts WHERE slug = $1', [req.params.slug]);
    const post   = result.rows[0];
    if (!post) return res.status(404).render('error', { title: '404', message: 'Post not found.' });
    if (post.author_id !== req.session.userId) {
      req.flash('error', 'You are not allowed to edit this post.');
      return res.redirect('/');
    }
    await pool.query(
      `UPDATE posts SET title=$1, content=$2, excerpt=$3, category_id=$4, published=$5, updated_at=NOW()
       WHERE id=$6`,
      [title, content, excerpt || null, category_id || null, published === 'on', post.id]
    );
    req.flash('success', 'Post updated successfully!');
    res.redirect(`/posts/${post.slug}`);
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to update post.');
    res.redirect(`/posts/${req.params.slug}/edit`);
  }
};

// ── DELETE /posts/:slug ──────────────────────────────────────
exports.deletePost = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM posts WHERE slug = $1', [req.params.slug]);
    const post   = result.rows[0];
    if (!post) return res.status(404).render('error', { title: '404', message: 'Post not found.' });
    if (post.author_id !== req.session.userId) {
      req.flash('error', 'You are not allowed to delete this post.');
      return res.redirect('/');
    }
    await pool.query('DELETE FROM posts WHERE id = $1', [post.id]);
    req.flash('success', 'Post deleted.');
    res.redirect('/');
  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to delete post.');
    res.redirect('/');
  }
};

// ── GET /dashboard ───────────────────────────────────────────
exports.getDashboard = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, c.name AS category_name,
              (SELECT COUNT(*) FROM comments cm WHERE cm.post_id = p.id) AS comment_count
       FROM posts p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.author_id = $1
       ORDER BY p.created_at DESC`,
      [req.session.userId]
    );
    res.render('posts/dashboard', { title: 'My Dashboard', posts: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).render('error', { title: 'Error', message: 'Failed to load dashboard.' });
  }
};
