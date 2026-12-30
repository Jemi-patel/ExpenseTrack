
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { generateToken } = require('../utils/tokenUtils');

const {
  validateRegister,
  validateLogin
} = require('../validators/authValidator');

// ======================================
// REGISTER
// ======================================

exports.register = async (req, res, next) => {
  try {
    const validationError = validateRegister(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();

    const [existingUser] = await pool.query(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      });
    }

    const passwordHash = await bcrypt.hash(
      req.body.password,
      12
    );

    const [result] = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES (?, ?, ?)`,
      [name, email, passwordHash]
    );

    const user = {
      id: result.insertId,
      name,
      email
    };

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token: generateToken(user),
      user
    });

  } catch (error) {
    next(error);
  }
};


// ======================================
// LOGIN
// ======================================

exports.login = async (req, res, next) => {
  try {
    const validationError = validateLogin(req.body);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const email = req.body.email.trim().toLowerCase();

    const [rows] = await pool.query(
      `SELECT id, name, email, password_hash
       FROM users
       WHERE email = ?`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    const user = rows[0];

    const isValidPassword = await bcrypt.compare(
      req.body.password,
      user.password_hash
    );

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    delete user.password_hash;

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token: generateToken(user),
      user
    });

  } catch (error) {
    next(error);
  }
};


// ======================================
// GET PROFILE
// ======================================

exports.me = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, created_at
       FROM users
       WHERE id = ?`,
      [req.user.userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      success: true,
      user: rows[0]
    });

  } catch (error) {
    next(error);
  }
};


// ======================================
// UPDATE PROFILE
// ======================================

exports.updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const { name, email } = req.body;

    if (
      typeof name !== 'string' ||
      !name.trim() ||
      typeof email !== 'string' ||
      !email.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required'
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address'
      });
    }

    const [existing] = await pool.query(
      `SELECT id
       FROM users
       WHERE email = ? AND id != ?`,
      [cleanEmail, userId]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'This email is already registered'
      });
    }

    await pool.query(
      `UPDATE users
       SET name = ?, email = ?
       WHERE id = ?`,
      [cleanName, cleanEmail, userId]
    );

    const [rows] = await pool.query(
      `SELECT id, name, email, created_at
       FROM users
       WHERE id = ?`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: rows[0]
    });

  } catch (error) {
    next(error);
  }
};


// ======================================
// CHANGE PASSWORD
// ======================================

exports.changePassword = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: 'All password fields are required'
      });
    }

    if (
      typeof newPassword !== 'string' ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: 'New password must contain at least 8 characters'
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirm password do not match'
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password'
      });
    }

    const [rows] = await pool.query(
      `SELECT password_hash
       FROM users
       WHERE id = ?`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const isValidPassword = await bcrypt.compare(
      currentPassword,
      rows[0].password_hash
    );

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    const passwordHash = await bcrypt.hash(
      newPassword,
      12
    );

    await pool.query(
      `UPDATE users
       SET password_hash = ?
       WHERE id = ?`,
      [passwordHash, userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });

  } catch (error) {
    next(error);
  }
};
