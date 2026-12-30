
const pool = require('../config/db');

//GET ALL TRANSACTIONS 
exports.list = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const [rows] = await pool.query(
      `SELECT
        id,
        title,
        category,
        DATE_FORMAT(transaction_date, '%Y-%m-%d') AS date,
        amount,
        type,
        method,
        icon,
        created_at
       FROM transactions
       WHERE user_id = ?
       ORDER BY transaction_date DESC, id DESC`,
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


//  CREATE TRANSACTION
exports.create = async (req, res, next) => {
  try {
    const {
      title,
      category,
      date,
      amount,
      type,
      method = 'UPI',
      icon = null
    } = req.body;

    const userId = req.user.userId;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Transaction title is required'
      });
    }

    if (!category || typeof category !== 'string' || !category.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Transaction category is required'
      });
    }

    if (
      !date ||
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid date in YYYY-MM-DD format'
      });
    }

    const transactionAmount = Number(amount);

    if (!Number.isFinite(transactionAmount) || transactionAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Transaction amount must be greater than zero'
      });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Transaction type must be income or expense'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO transactions
       (user_id, title, category, transaction_date, amount, type, method, icon)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        title.trim(),
        category.trim(),
        date,
        transactionAmount,
        type,
        method,
        icon
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: {
        id: result.insertId,
        title: title.trim(),
        category: category.trim(),
        date,
        amount: transactionAmount,
        type,
        method,
        icon
      }
    });

  } catch (error) {
    next(error);
  }
};


exports.update = async (req, res, next) => {
  try {
    const {
      title,
      category,
      date,
      amount,
      type,
      method = 'UPI',
      icon = null
    } = req.body;

    const userId = req.user.userId;
    const transactionId = req.params.id;

    if (!/^[1-9]\d*$/.test(transactionId || '')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transaction ID'
      });
    }

    if (
      !title ||
      typeof title !== 'string' ||
      !title.trim() ||
      !category ||
      typeof category !== 'string' ||
      !category.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid title and category are required'
      });
    }

    if (
      !date ||
      typeof date !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid date in YYYY-MM-DD format'
      });
    }

    const transactionAmount = Number(amount);

    if (!Number.isFinite(transactionAmount) || transactionAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Transaction amount must be greater than zero'
      });
    }

    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Transaction type must be income or expense'
      });
    }

    const [result] = await pool.query(
      `UPDATE transactions
       SET title = ?,
           category = ?,
           transaction_date = ?,
           amount = ?,
           type = ?,
           method = ?,
           icon = ?
       WHERE id = ? AND user_id = ?`,
      [
        title.trim(),
        category.trim(),
        date,
        transactionAmount,
        type,
        method,
        icon,
        transactionId,
        userId
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Transaction updated successfully'
    });

  } catch (error) {
    next(error);
  }
};


//  DELETE TRANSACTION 
exports.remove = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const transactionId = req.params.id;

    if (!/^[1-9]\d*$/.test(transactionId || '')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transaction ID'
      });
    }

    const [result] = await pool.query(
      `DELETE FROM transactions
       WHERE id = ? AND user_id = ?`,
      [transactionId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully'
    });

  } catch (error) {
    next(error);
  }
};
