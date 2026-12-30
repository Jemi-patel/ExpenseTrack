
const pool = require('../config/db');

const budgetSelect = `
  SELECT
    b.id,
    b.name,
    b.amount AS \`limit\`,
    b.month,
    b.color,
    COALESCE(
      (
        SELECT SUM(t.amount)
        FROM transactions t
        WHERE t.user_id = b.user_id
          AND t.category = b.name
          AND t.type = 'expense'
          AND DATE_FORMAT(t.transaction_date, '%Y-%m') = b.month
      ),
      0
    ) AS spent
  FROM budgets b
`;

const validateCategory = async (userId, name) => {
  const [rows] = await pool.query(
    `SELECT id
     FROM categories
     WHERE user_id = ?
       AND name = ?
       AND type IN ('expense', 'both')
     LIMIT 1`,
    [userId, name]
  );

  return rows.length > 0;
};

const handleDuplicate = (error, res, next) => {
  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A budget already exists for this category and month.'
    });
  }

  return next(error);
};


exports.list = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [rows] = await pool.query(
      `${budgetSelect}
       WHERE b.user_id = ?
       ORDER BY b.month DESC, b.name ASC`,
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


exports.create = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const {
      name,
      amount,
      month,
      color = '#6c63ff'
    } = req.body;

    // Validate fields
    if (
      !name ||
      amount === undefined ||
      amount === null ||
      !month
    ) {
      return res.status(400).json({
        success: false,
        message: 'Category, amount and month are required.'
      });
    }

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Valid category name is required.'
      });
    }

    const budgetAmount = Number(amount);

    if (!Number.isFinite(budgetAmount) || budgetAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Budget amount must be greater than zero.'
      });
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: 'Month must be in YYYY-MM format.'
      });
    }

    if (
      typeof color !== 'string' ||
      !/^#[0-9a-fA-F]{6}$/.test(color)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid color.'
      });
    }

    const categoryName = name.trim();

    const isValidCategory = await validateCategory(
      userId,
      categoryName
    );

    if (!isValidCategory) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid expense category.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO budgets
       (user_id, name, amount, month, color)
       VALUES (?, ?, ?, ?, ?)`,
      [
        userId,
        categoryName,
        budgetAmount,
        month,
        color
      ]
    );

    const [rows] = await pool.query(
      `${budgetSelect}
       WHERE b.id = ? AND b.user_id = ?`,
      [result.insertId, userId]
    );

    return res.status(201).json({
      success: true,
      message: 'Budget created successfully.',
      data: rows[0]
    });

  } catch (error) {
    handleDuplicate(error, res, next);
  }
};


exports.update = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const budgetId = req.params.id;

    const {
      name,
      amount,
      month,
      color
    } = req.body;

    if (!/^[1-9]\d*$/.test(budgetId || '')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid budget ID.'
      });
    }

    if (
      !name ||
      amount === undefined ||
      amount === null ||
      !month
    ) {
      return res.status(400).json({
        success: false,
        message: 'Category, amount and month are required.'
      });
    }

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Valid category name is required.'
      });
    }

    const budgetAmount = Number(amount);

    if (!Number.isFinite(budgetAmount) || budgetAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Budget amount must be greater than zero.'
      });
    }

    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: 'Month must be in YYYY-MM format.'
      });
    }

    if (
      color !== undefined &&
      (typeof color !== 'string' ||
        !/^#[0-9a-fA-F]{6}$/.test(color))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid color.'
      });
    }

    const [existing] = await pool.query(
      `SELECT id
       FROM budgets
       WHERE id = ? AND user_id = ?`,
      [budgetId, userId]
    );

    if (!existing.length) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found.'
      });
    }

    const categoryName = name.trim();

    const isValidCategory = await validateCategory(
      userId,
      categoryName
    );

    if (!isValidCategory) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid expense category.'
      });
    }

    await pool.query(
      `UPDATE budgets
       SET name = ?,
           amount = ?,
           month = ?,
           color = COALESCE(?, color)
       WHERE id = ? AND user_id = ?`,
      [
        categoryName,
        budgetAmount,
        month,
        color || null,
        budgetId,
        userId
      ]
    );

    const [rows] = await pool.query(
      `${budgetSelect}
       WHERE b.id = ? AND b.user_id = ?`,
      [budgetId, userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Budget updated successfully.',
      data: rows[0]
    });

  } catch (error) {
    handleDuplicate(error, res, next);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const budgetId = req.params.id;

    if (!/^[1-9]\d*$/.test(budgetId || '')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid budget ID.'
      });
    }

    const [result] = await pool.query(
      `DELETE FROM budgets
       WHERE id = ? AND user_id = ?`,
      [budgetId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Budget deleted successfully.'
    });

  } catch (error) {
    next(error);
  }
};
