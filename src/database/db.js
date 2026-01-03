const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const { app } = require("electron");

const dbPath = path.join(app.getPath("userData"), "jobs.db");

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("❌ DB ERROR", err);
  } else {
    console.log("✅ SQLite connected at:", dbPath);
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company      TEXT NOT NULL,
    position     TEXT NOT NULL,
    location     TEXT,
    link       TEXT,
    via          TEXT,
    apply_date   DATE,
    status       INTEGER NOT NULL DEFAULT 0,
    note         TEXT,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

module.exports = db;
