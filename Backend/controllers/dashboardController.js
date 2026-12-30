
const pool = require('../config/db');

//  GET DASHBOARD SUMMARY 
exports.summary = async (req, res, next) => {
  try {
    const userId = req.user.userId;

    // Get total income and expenses
    const [totals] = await pool.query(
      `SELECT
        COALESCE(
          SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END),
          0
        ) AS totalIncome,

        COALESCE(
          SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END),
          0
        ) AS totalExpenses

       FROM transactions
       WHERE user_id = ?`,
      [userId]
    );

    // Get current month's total budget
    const [budgetRows] = await pool.query(
      `SELECT
        COALESCE(SUM(amount), 0) AS totalBudget
       FROM budgets
       WHERE user_id = ?
         AND month = DATE_FORMAT(CURDATE(), '%Y-%m')`,
      [userId]
    );

    // Convert database values into numbers
    const totalIncome = Number(totals[0].totalIncome);
    const totalExpenses = Number(totals[0].totalExpenses);
    const totalBudget = Number(budgetRows[0].totalBudget);

    // Calculate balance and remaining budget
    const totalBalance = totalIncome - totalExpenses;
    const budgetRemaining = totalBudget - totalExpenses;

    // Send response
    return res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpenses,
        totalBalance,
        totalBudget,
        budgetRemaining
      }
    });

  } catch (error) {
    next(error);
  }
};
