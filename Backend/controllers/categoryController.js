
const pool = require('../config/db');

// GET ALL CATEGORIES
exports.list = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [rows] = await pool.query(
      `SELECT id, name, type, color
       FROM categories
       WHERE user_id = ?
       ORDER BY name ASC`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error) {
    next(error);
  }
};


// CREATE CATEGORY
exports.create = async (req, res, next) => {
  try {
    const {
      name,
      type = 'expense'
    } = req.body;

    const userId = req.user.userId;
    const color = '#6c63ff';

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const allowedTypes = ['income', 'expense', 'both'];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Category type must be income, expense or both'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO categories
       (user_id, name, type, color)
       VALUES (?, ?, ?, ?)`,
      [userId, name.trim(), type, color]
    );

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: {
        id: result.insertId,
        name: name.trim(),
        type,
        color
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Category already exists'
      });
    }

    next(error);
  }
};


// UPDATE CATEGORY
exports.update = async (req, res, next) => {
  try {
    const categoryId = Number(req.params.id);
    const userId = req.user.userId;
    const { name, type } = req.body;

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      });
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    const allowedTypes = ['income', 'expense', 'both'];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Category type must be income, expense or both'
      });
    }

    const [result] = await pool.query(
      `UPDATE categories
       SET name = ?, type = ?
       WHERE id = ? AND user_id = ?`,
      [name.trim(), type, categoryId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const [rows] = await pool.query(
      `SELECT id, name, type, color
       FROM categories
       WHERE id = ? AND user_id = ?`,
      [categoryId, userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: rows[0]
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Category already exists'
      });
    }

    next(error);
  }
};


// DELETE CATEGORY
exports.remove = async (req, res, next) => {
  try {
    const categoryId = Number(req.params.id);
    const userId = req.user.userId;

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      });
    }

    const [result] = await pool.query(
      `DELETE FROM categories
       WHERE id = ? AND user_id = ?`,
      [categoryId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    if (
      error.code === 'ER_ROW_IS_REFERENCED_2' ||
      error.code === 'ER_ROW_IS_REFERENCED'
    ) {
      return res.status(409).json({
        success: false,
        message: 'This category is linked to existing transactions and cannot be deleted.'
      });
    }

    next(error);
  }
};
