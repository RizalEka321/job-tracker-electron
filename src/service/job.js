const db = require("../database/db");

function getJobs() {
  return new Promise((resolve, reject) => {
    db.all("SELECT * FROM jobs ORDER BY id DESC", [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function getJobById(id) {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM jobs WHERE id = ?", [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function addJob(job) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO jobs 
      (company, position, location, link, via, apply_date, status, note, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    `;

    const params = [job.company, job.position, job.location, job.link, job.via, job.apply_date, job.status, job.note];

    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID });
    });
  });
}

function updateJob(id, job) {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE jobs SET
        company = ?,
        position = ?,
        location = ?,
        link = ?,
        via = ?,
        apply_date = ?,
        status = ?,
        note = ?
      WHERE id = ?
    `;

    const params = [job.company, job.position, job.location, job.link, job.via, job.apply_date, job.status, job.note, id];

    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(true);
    });
  });
}

function updateStatus(id, status) {
  return new Promise((resolve, reject) => {
    db.run("UPDATE jobs SET status = ? WHERE id = ?", [status, id], function (err) {
      if (err) reject(err);
      else resolve(true);
    });
  });
}

function deleteJob(id) {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM jobs WHERE id = ?", [id], function (err) {
      if (err) reject(err);
      else resolve(true);
    });
  });
}

module.exports = {
  getJobs,
  getJobById,
  addJob,
  updateJob,
  updateStatus,
  deleteJob,
};
