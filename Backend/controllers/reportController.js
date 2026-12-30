
const pool = require('../config/db');

// ======================================
// DATE HELPERS
// ======================================

const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const calculateTotals = (rows) => {
  const income = rows
    .filter(row => row.type === 'income')
    .reduce((sum, row) => sum + Number(row.amount || 0), 0);

  const expense = rows
    .filter(row => row.type === 'expense')
    .reduce((sum, row) => sum + Number(row.amount || 0), 0);

  return {
    income,
    expense,
    savings: income - expense
  };
};

const percentageChange = (current, previous) => {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return Number(
    (((current - previous) / Math.abs(previous)) * 100).toFixed(1)
  );
};


// ======================================
// GET REPORTS
// ======================================

exports.getReports = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const period = req.query.period || '6months';

    const now = new Date();

    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    let months;
    let currentStartDate;
    let previousStartDate;
    let previousEndDate;

    // ----------------------------------
    // PERIOD CONFIGURATION
    // ----------------------------------

    if (period === '6months') {
      months = 6;

      currentStartDate = new Date(
        currentYear,
        currentMonth - 5,
        1
      );

      previousStartDate = new Date(
        currentYear,
        currentMonth - 11,
        1
      );

      previousEndDate = currentStartDate;

    } else if (period === '12months') {
      months = 12;

      currentStartDate = new Date(
        currentYear,
        currentMonth - 11,
        1
      );

      previousStartDate = new Date(
        currentYear,
        currentMonth - 23,
        1
      );

      previousEndDate = currentStartDate;

    } else if (period === 'thisyear') {
      months = currentMonth + 1;

      currentStartDate = new Date(
        currentYear,
        0,
        1
      );

      previousStartDate = new Date(
        currentYear - 1,
        0,
        1
      );

      previousEndDate = new Date(
        currentYear - 1,
        currentMonth,
        now.getDate() + 1
      );

    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid report period.'
      });
    }

    // ----------------------------------
    // DATE RANGES
    // ----------------------------------

    const currentStart = formatDate(currentStartDate);
    const previousStart = formatDate(previousStartDate);
    const previousEnd = formatDate(previousEndDate);

    const tomorrow = new Date(
      currentYear,
      currentMonth,
      now.getDate() + 1
    );

    const currentEnd = formatDate(tomorrow);

    // ----------------------------------
    // FETCH USER TRANSACTIONS
    // ----------------------------------

    const [rows] = await pool.query(
      `SELECT
        category,
        type,
        amount,
        DATE_FORMAT(transaction_date, '%Y-%m-%d') AS transactionDay,
        DATE_FORMAT(transaction_date, '%Y-%m') AS month
       FROM transactions
       WHERE user_id = ?
         AND transaction_date >= ?
         AND transaction_date < ?
       ORDER BY transaction_date ASC`,
      [
        userId,
        previousStart,
        currentEnd
      ]
    );

    // ----------------------------------
    // SPLIT CURRENT / PREVIOUS PERIOD
    // ----------------------------------

    const currentRows = rows.filter(
      row =>
        row.transactionDay >= currentStart &&
        row.transactionDay < currentEnd
    );

    const previousRows = rows.filter(
      row =>
        row.transactionDay >= previousStart &&
        row.transactionDay < previousEnd
    );

    const currentTotals = calculateTotals(currentRows);
    const previousTotals = calculateTotals(previousRows);

    // ----------------------------------
    // SUMMARY
    // ----------------------------------

    const summary = {
      income: currentTotals.income,
      expense: currentTotals.expense,
      savings: currentTotals.savings,

      incomeChange: percentageChange(
        currentTotals.income,
        previousTotals.income
      ),

      expenseChange: percentageChange(
        currentTotals.expense,
        previousTotals.expense
      ),

      savingsChange: percentageChange(
        currentTotals.savings,
        previousTotals.savings
      )
    };

    // ----------------------------------
    // MONTHLY CHART DATA
    // ----------------------------------

    const monthlyMap = {};

    for (let i = 0; i < months; i++) {
      const date = new Date(
        currentStartDate.getFullYear(),
        currentStartDate.getMonth() + i,
        1
      );

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`;

      monthlyMap[key] = {
        month: date.toLocaleString('en-IN', {
          month: 'short'
        }),

        year: date.getFullYear(),

        income: 0,
        expense: 0,
        savings: 0
      };
    }

    currentRows.forEach(row => {
      const monthData = monthlyMap[row.month];

      if (!monthData) return;

      if (row.type === 'income') {
        monthData.income += Number(row.amount);
      }

      if (row.type === 'expense') {
        monthData.expense += Number(row.amount);
      }
    });

    const monthly = Object.values(monthlyMap).map(item => ({
      ...item,
      savings: item.income - item.expense
    }));

    // ----------------------------------
    // CATEGORY-WISE EXPENSE BREAKDOWN
    // ----------------------------------

    const categoryMap = {};

    currentRows
      .filter(row => row.type === 'expense')
      .forEach(row => {
        const name = row.category || 'Uncategorized';

        categoryMap[name] =
          (categoryMap[name] || 0) + Number(row.amount);
      });

    const categories = Object.entries(categoryMap)
      .map(([name, amount]) => ({
        name,
        amount,
        percentage: currentTotals.expense > 0
          ? Number(
              ((amount / currentTotals.expense) * 100).toFixed(1)
            )
          : 0
      }))
      .sort((a, b) => b.amount - a.amount);

    // ----------------------------------
    // RESPONSE
    // ----------------------------------

    return res.status(200).json({
      success: true,
      data: {
        period,
        summary,
        monthly,
        categories
      }
    });

  } catch (error) {
    next(error);
  }
};
