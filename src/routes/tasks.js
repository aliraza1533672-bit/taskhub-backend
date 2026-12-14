const express = require("express");
const pool = require("../db");

const router = express.Router();

// Validate task ID
function validateTaskId(id) {
  return /^\d+$/.test(id) && Number(id) > 0;
}

// GET: Fetch all tasks
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT * FROM tasks ORDER BY created_at DESC"
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// POST: Create a task
router.post("/", async (req, res, next) => {
  try {
    const { title, description = "" } = req.body || {};

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required and must be text"
      });
    }

    if (title.trim().length > 200) {
      return res.status(400).json({
        success: false,
        message: "Task title cannot exceed 200 characters"
      });
    }

    if (typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be text"
      });
    }

    const result = await pool.query(
      "INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING *",
      [title.trim(), description]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// PATCH: Update an existing task
router.patch("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateTaskId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const { title, description, completed } = req.body || {};

    if (
      title === undefined &&
      description === undefined &&
      completed === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required"
      });
    }

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Title must be non-empty text"
        });
      }

      if (title.trim().length > 200) {
        return res.status(400).json({
          success: false,
          message: "Task title cannot exceed 200 characters"
        });
      }
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be text"
      });
    }

    if (completed !== undefined && typeof completed !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Completed must be true or false"
      });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           completed = COALESCE($3, completed),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [
        title === undefined ? null : title.trim(),
        description ?? null,
        completed ?? null,
        id
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// DELETE: Delete a task
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!validateTaskId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID"
      });
    }

    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    res.json({
      success: true,
      message: "Task deleted successfully"
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
