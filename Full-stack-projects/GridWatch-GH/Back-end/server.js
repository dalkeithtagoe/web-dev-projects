const path = require("path");
const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });

function createPool(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is missing in .env");
  }
  return new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000,
  });
}

function createApp(pool = createPool()) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  async function checkDatabase() {
    const client = await pool.connect();
    try {
      await client.query("SELECT 1");
      return { ok: true, message: "Database connection successful." };
    } finally {
      client.release();
    }
  }

  // Check whether API is running successfully
  app.get("/api", (_req, res) => {
    res.json({
      message: "GridWatch API is running successfully",
      status: "OK",
    });
  });

  // Health & DB check
  app.get("/api/health", async (_req, res) => {
    try {
      const db = await checkDatabase();
      res.json({ ok: true, database: "connected", message: db.message });
    } catch (err) {
      console.error("Health check DB error:", err.message);
      res.status(500).json({
        ok: false,
        database: "disconnected",
        error: "Database connection failed.",
        details: err.message,
      });
    }
  });

  // Dedicated DB connection test endpoint
  app.get("/api/db-test", async (_req, res) => {
    try {
      const db = await checkDatabase();
      res.status(200).json({ success: true, message: db.message });
    } catch (err) {
      console.error("DB test failed:", err.message);
      res.status(500).json({
        success: false,
        message: "Database connection failed.",
        error: err.message,
      });
    }
  });

  // Register
  app.post("/api/register", async (req, res) => {
    const { name, email, password, location, backup } = req.body;
    const cleanEmail = email.trim().toLowerCase();

    const exists = await pool.query("SELECT id FROM users WHERE email = $1", [cleanEmail]);
    if (exists.rows.length > 0) {
      return res.status(400).json({ error: "Email already registered." });
    }

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, location, backup_setup, role)
       VALUES ($1, $2, $3, $4, $5, 'user')
       RETURNING id, name, email, location, backup_setup AS backup, role`,
      [name.trim(), cleanEmail, password, location.trim(), backup]
    );
    res.status(201).json(result.rows[0]);
  });

  // Login
  app.post("/api/login", async (req, res) => {
    const cleanEmail = req.body.email.trim().toLowerCase();
    const result = await pool.query(
      `SELECT id, name, email, password_hash, location, backup_setup AS backup, role
       FROM users WHERE email = $1`,
      [cleanEmail]
    );
    const user = result.rows[0];
    if (!user || user.password_hash !== req.body.password) {
      return res.status(401).json({ error: "Invalid login details." });
    }
    res.json(user);
  });

  // Reset password
  app.post("/api/reset-password", async (req, res) => {
    const cleanEmail = req.body.email.trim().toLowerCase();
    const result = await pool.query(
      "UPDATE users SET password_hash = $1 WHERE email = $2 RETURNING id",
      [req.body.password, cleanEmail]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "No account found with that email." });
    }
    res.json({ message: "Password reset. You can now login." });
  });

  // Update profile
  app.put("/api/profile", async (req, res) => {
    const { email, name, location, backup } = req.body;
    const result = await pool.query(
      `UPDATE users SET name = $1, location = $2, backup_setup = $3
       WHERE email = $4
       RETURNING id, name, email, location, backup_setup AS backup, role`,
      [name.trim(), location.trim(), backup, email]
    );
    res.json(result.rows[0]);
  });

  // Change password
  app.put("/api/password", async (req, res) => {
    const { email, currentPassword, newPassword } = req.body;
    const found = await pool.query("SELECT password_hash FROM users WHERE email = $1", [email]);
    if (!found.rows[0] || found.rows[0].password_hash !== currentPassword) {
      return res.status(400).json({ error: "Current password is incorrect." });
    }
    await pool.query("UPDATE users SET password_hash = $1 WHERE email = $2", [newPassword, email]);
    res.json({ message: "Password changed." });
  });

  // Get reports (with search, status filter, sort)
  app.get("/api/reports", async (req, res) => {
    const area = (req.query.area || "").trim();
    const status = (req.query.status || "").trim();
    const order = req.query.sort === "oldest" ? "ASC" : "DESC";

    const result = await pool.query(
      `SELECT id, area, status, notes, reporter_name AS reporter, confirms, verified,
              to_char(created_at, 'YYYY-MM-DD HH24:MI') AS time
       FROM reports
       WHERE area ILIKE $1 AND ($2 = '' OR status = $2)
       ORDER BY created_at ${order}`,
      [`%${area}%`, status]
    );
    res.json(result.rows);
  });

  // Post a report
  app.post("/api/reports", async (req, res) => {
    const { area, status, notes, reporter } = req.body;
    const result = await pool.query(
      `INSERT INTO reports (area, status, notes, reporter_name)
       VALUES ($1, $2, $3, $4)
       RETURNING id, area, status, notes, reporter_name AS reporter, confirms, verified,
                 to_char(created_at, 'YYYY-MM-DD HH24:MI') AS time`,
      [area.trim(), status, (notes || "").trim() || "No notes.", reporter || "Community member"]
    );
    res.status(201).json(result.rows[0]);
  });

  // Confirm a report
  app.post("/api/reports/:id/confirm", async (req, res) => {
    const result = await pool.query(
      "UPDATE reports SET confirms = confirms + 1 WHERE id = $1 RETURNING id, confirms",
      [req.params.id]
    );
    res.json(result.rows[0]);
  });

  // Admin: verify a report
  app.patch("/api/reports/:id/verify", async (req, res) => {
    const result = await pool.query(
      "UPDATE reports SET verified = TRUE WHERE id = $1 RETURNING id, verified",
      [req.params.id]
    );
    res.json(result.rows[0]);
  });

  // Admin: delete a report
  app.delete("/api/reports/:id", async (req, res) => {
    await pool.query("DELETE FROM reports WHERE id = $1", [req.params.id]);
    res.json({ deleted: true });
  });

  // Admin: stats
  app.get("/api/stats", async (_req, res) => {
    const reports = await pool.query("SELECT COUNT(*)::int AS c FROM reports");
    const users = await pool.query("SELECT COUNT(*)::int AS c FROM users");
    const areas = await pool.query(
      "SELECT COUNT(DISTINCT LOWER(area))::int AS c FROM reports WHERE status = 'Outage'"
    );
    res.json({
      totalReports: reports.rows[0].c,
      totalUsers: users.rows[0].c,
      outageAreas: areas.rows[0].c,
    });
  });

  // Advisories: get all in placement order
  app.get("/api/advisories", async (_req, res) => {
    const result = await pool.query("SELECT id, title, content FROM advisories ORDER BY id ASC");
    res.json(result.rows);
  });

  // Advisories: create or edit
  app.post("/api/advisories", async (req, res) => {
    const { id, title, content } = req.body;
    if (id) {
      const updated = await pool.query(
        "UPDATE advisories SET title = $1, content = $2 WHERE id = $3 RETURNING id, title, content",
        [title.trim(), content.trim(), id]
      );
      return res.json(updated.rows[0]);
    }
    const created = await pool.query(
      "INSERT INTO advisories (title, content) VALUES ($1, $2) RETURNING id, title, content",
      [title.trim(), content.trim()]
    );
    res.status(201).json(created.rows[0]);
  });

  // Advisories: delete
  app.delete("/api/advisories/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid advisory id." });
    }
    const deleted = await pool.query("DELETE FROM advisories WHERE id = $1 RETURNING id", [id]);
    if (deleted.rows.length === 0) {
      return res.status(404).json({ error: "Advisory not found." });
    }
    res.json({ deleted: true, id: deleted.rows[0].id });
  });

  // Bookmarks: get & toggle for a user
  app.get("/api/bookmarks", async (req, res) => {
    const result = await pool.query(
      `SELECT t.title FROM bookmarks b
       JOIN users u ON u.id = b.user_id
       JOIN tips t ON t.id = b.tip_id
       WHERE LOWER(u.email) = LOWER($1)`,
      [String(req.query.email || "").trim()]
    );
    res.json(result.rows.map((r) => r.title));
  });

  app.post("/api/bookmarks/toggle", async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const title = String(req.body.title || "").trim();
    if (!email || !title) return res.json([]);

    const user = await pool.query("SELECT id FROM users WHERE LOWER(email) = $1", [email]);
    if (!user.rows[0]) return res.json([]);

    let tip = await pool.query("SELECT id FROM tips WHERE LOWER(title) = LOWER($1)", [title]);
    if (!tip.rows[0]) {
      tip = await pool.query(
        "INSERT INTO tips (title, category) VALUES ($1, $2) RETURNING id",
        [title, "General"]
      );
    }

    const userId = user.rows[0].id;
    const tipId = tip.rows[0].id;

    const existing = await pool.query(
      "SELECT 1 FROM bookmarks WHERE user_id = $1 AND tip_id = $2",
      [userId, tipId]
    );

    if (existing.rows.length > 0) {
      await pool.query("DELETE FROM bookmarks WHERE user_id = $1 AND tip_id = $2", [userId, tipId]);
    } else {
      await pool.query("INSERT INTO bookmarks (user_id, tip_id) VALUES ($1, $2)", [userId, tipId]);
    }

    const all = await pool.query(
      "SELECT t.title FROM bookmarks b JOIN tips t ON t.id = b.tip_id WHERE b.user_id = $1",
      [userId]
    );
    res.json(all.rows.map((r) => r.title));
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || "Server error" });
  });

  app.locals.checkDatabase = checkDatabase;
  app.locals.pool = pool;
  return app;
}

async function startServer() {
  const pool = createPool();
  const app = createApp(pool);
  const port = process.env.PORT || 3000;

  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });

  try {
    const db = await app.locals.checkDatabase();
    console.log(db.message);
  } catch (err) {
    console.error("Database connection failed:", err.message);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { createApp, createPool, startServer };
