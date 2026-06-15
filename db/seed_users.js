/**
 * db/seed_users.js
 * Run AFTER npm install and after schema.sql has been applied:
 *   node db/seed_users.js
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool   = require('./pool');

async function seed() {
  try {
    console.log('🌱 Seeding users...');

    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);

    // Insert users (ignore if already exists)
    const u1 = await pool.query(
      `INSERT INTO users (username, email, password, bio)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password
       RETURNING id`,
      ['admin', 'admin@blog.com', hash, 'Site administrator and lead writer.']
    );

    const u2 = await pool.query(
      `INSERT INTO users (username, email, password, bio)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password
       RETURNING id`,
      ['jane_doe', 'jane@blog.com', hash, 'Travel enthusiast and food lover.']
    );

    const adminId = u1.rows[0].id;
    const janeId  = u2.rows[0].id;

    console.log(`✅ Users created — admin id: ${adminId}, jane id: ${janeId}`);

    // Insert sample posts
    const p1 = await pool.query(
      `INSERT INTO posts (title, slug, content, excerpt, category_id, author_id, published)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [
        'Welcome to Our Blog Platform',
        'welcome-to-our-blog-platform',
        'Welcome to our brand new blog platform built with Node.js, Express, EJS, and PostgreSQL! This is a full-stack web application that demonstrates server-side rendering with dynamic data from a relational database.',
        'Welcome to our brand new blog platform built with Node.js, Express, EJS, and PostgreSQL!',
        5, adminId, true
      ]
    );

    const p2 = await pool.query(
      `INSERT INTO posts (title, slug, content, excerpt, category_id, author_id, published)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [
        'Getting Started with Node.js',
        'getting-started-with-nodejs',
        'Node.js is a powerful JavaScript runtime built on Chrome\'s V8 engine. It allows developers to run JavaScript on the server side, making it possible to build fast and scalable network applications.',
        'Node.js is a powerful JavaScript runtime that lets you run JavaScript on the server side.',
        1, adminId, true
      ]
    );

    const p3 = await pool.query(
      `INSERT INTO posts (title, slug, content, excerpt, category_id, author_id, published)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [
        'Top 5 Travel Destinations for 2026',
        'top-5-travel-destinations-2026',
        'Traveling opens your eyes to new cultures and experiences. Top picks: 1. Kyoto, Japan  2. Cape Town, South Africa  3. Lisbon, Portugal  4. Patagonia, Argentina  5. Bali, Indonesia.',
        'Discover the world\'s most breathtaking travel destinations for 2026.',
        2, janeId, true
      ]
    );

    // Seed comments only if posts were freshly inserted
    if (p1.rows.length) {
      await pool.query('INSERT INTO comments (body, post_id, author_id) VALUES ($1,$2,$3)',
        ['Great introduction! Looking forward to more posts.', p1.rows[0].id, janeId]);
    }
    if (p2.rows.length) {
      await pool.query('INSERT INTO comments (body, post_id, author_id) VALUES ($1,$2,$3)',
        ['This is really helpful for beginners, thanks!', p2.rows[0].id, janeId]);
    }
    if (p3.rows.length) {
      await pool.query('INSERT INTO comments (body, post_id, author_id) VALUES ($1,$2,$3)',
        ['Kyoto is amazing — highly recommend visiting in spring!', p3.rows[0].id, adminId]);
    }

    console.log('✅ Sample posts and comments seeded.');
    console.log('\n🎉 Done! You can now log in with:');
    console.log('   Email:    admin@blog.com');
    console.log('   Password: password123\n');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
  } finally {
    await pool.end();
  }
}

seed();
