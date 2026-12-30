
const pool = require('../config/db');

// ======================================
// COMMON QUERY
// ======================================

const goalSelect = `
  SELECT
    id,
    name,
    target_amount AS target,
    saved_amount AS saved,
    DATE_FORMAT(target_date, '%Y-%m-%d') AS date,
    color
  FROM savings_goals
`;

// ======================================
// VALIDATE DATE
// ======================================

const isValidDate = (date) => {
  if (date === null || date === '') return true;

  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return false;
  }

  const [year, month, day] = date.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));

  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
};

// ======================================
// VALIDATE COLOR
// ======================================

const isValidColor = (color) =>
  typeof color === 'string' &&
  /^#[0-9A-Fa-f]{6}$/.test(color);

// ======================================
// GET ALL SAVINGS GOALS
// ======================================

exports.list = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [rows] = await pool.query(
      `${goalSelect}
       WHERE user_id = ?
       ORDER BY id DESC`,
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

// ======================================
// CREATE SAVINGS GOAL
// ======================================

exports.create = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const {
      name,
      target,
      saved = 0,
      date = null,
      color = '#6c63ff'
    } = req.body;

    // NAME
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Goal name is required and must be under 100 characters.'
      });
    }

    // TARGET
    const targetAmount = Number(target);

    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Target amount must be greater than zero.'
      });
    }

    // SAVED AMOUNT
    const savedAmount = Number(saved);

    if (!Number.isFinite(savedAmount) || savedAmount < 0) {
      return res.status(400).json({
        success: false,
        message: 'Saved amount cannot be negative.'
      });
    }

    // DATE
    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid date in YYYY-MM-DD format.'
      });
    }

    // COLOR
    if (!isValidColor(color)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid HEX color.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO savings_goals
       (user_id, name, target_amount, saved_amount, target_date, color)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        userId,
        name.trim(),
        targetAmount,
        savedAmount,
        date || null,
        color
      ]
    );

    const [rows] = await pool.query(
      `${goalSelect}
       WHERE id = ? AND user_id = ?`,
      [result.insertId, userId]
    );

    return res.status(201).json({
      success: true,
      message: 'Savings goal created successfully.',
      data: rows[0]
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// UPDATE SAVINGS GOAL
// ======================================

exports.update = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const goalId = req.params.id;

    const {
      name,
      target,
      date = null,
      color = '#6c63ff'
    } = req.body;

    if (!/^[1-9]\d*$/.test(goalId || '')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid savings goal ID.'
      });
    }

    // NAME
    if (
      typeof name !== 'string' ||
      !name.trim() ||
      name.trim().length > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid goal name is required.'
      });
    }

    // TARGET
    const targetAmount = Number(target);

    if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Target amount must be greater than zero.'
      });
    }

    // DATE
    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid target date.'
      });
    }

    // COLOR
    if (!isValidColor(color)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid HEX color.'
      });
    }

    const [result] = await pool.query(
      `UPDATE savings_goals
       SET name = ?,
           target_amount = ?,
           target_date = ?,
           color = ?
       WHERE id = ? AND user_id = ?`,
      [
        name.trim(),
        targetAmount,
        date || null,
        color,
        goalId,
        userId
      ]
    );

    if (result.affectedRows === 0) {
      const [existing] = await pool.query(
        `SELECT id FROM savings_goals
         WHERE id = ? AND user_id = ?`,
        [goalId, userId]
      );

      if (existing.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Savings goal not found.'
        });
      }
    }

    const [rows] = await pool.query(
      `${goalSelect}
       WHERE id = ? AND user_id = ?`,
      [goalId, userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Savings goal updated successfully.',
      data: rows[0]
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// ADD SAVINGS CONTRIBUTION
// ======================================

exports.addSavings = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const goalId = req.params.id;
    const amount = Number(req.body.amount);

    if (!/^[1-9]\d*$/.test(goalId || '')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid savings goal ID.'
      });
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Enter a positive savings amount.'
      });
    }

    const [result] = await pool.query(
      `UPDATE savings_goals
       SET saved_amount = saved_amount + ?
       WHERE id = ? AND user_id = ?`,
      [amount, goalId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found.'
      });
    }

    const [rows] = await pool.query(
      `${goalSelect}
       WHERE id = ? AND user_id = ?`,
      [goalId, userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Savings added successfully.',
      data: rows[0]
    });

  } catch (error) {
    next(error);
  }
};

// ======================================
// DELETE SAVINGS GOAL
// ======================================

exports.remove = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const goalId = req.params.id;

    if (!/^[1-9]\d*$/.test(goalId || '')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid savings goal ID.'
      });
    }

    const [result] = await pool.query(
      `DELETE FROM savings_goals
       WHERE id = ? AND user_id = ?`,
      [goalId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Savings goal deleted successfully.'
    });

  } catch (error) {
    next(error);
  }
};
