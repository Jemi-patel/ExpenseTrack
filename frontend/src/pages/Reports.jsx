
import { useEffect, useState } from 'react';

import {
  Download,
  CalendarDays,
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  AlertCircle,
  LoaderCircle,
  PieChart as PieIcon,
  BarChart3,
  RefreshCw
} from 'lucide-react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';

import api from '../services/api';
import '../styles/reports.css';


const money = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

const chartColors = [
  '#635bdb',
  '#22a699',
  '#f2aa4c',
  '#e87979',
  '#5b9bd5',
  '#a78bfa',
  '#38bdf8',
  '#14b8a6'
];

const periodLabels = {
  '6months': 'Last 6 months',
  '12months': 'Last 12 months',
  thisyear: 'This year'
};

const getChangeText = (value, invert = false) => {
  if (value === null || value === undefined) {
    return 'New activity';
  }

  const change = Number(value);

  if (change === 0) {
    return 'No change from previous period';
  }

  const isPositive = invert
    ? change < 0
    : change > 0;

  const arrow = change > 0 ? '↑' : '↓';

  return `${arrow} ${Math.abs(change)}% from previous period`;
};


// ======================================
// MAIN REPORTS COMPONENT
// ======================================

export default function Reports() {

  const [period, setPeriod] = useState('6months');

  const [report, setReport] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadReports = async () => {

    try {
      setLoading(true);
      setError('');

      const response = await api.get('/reports', {
        params: {
          period
        }
      });

      setReport(response.data.data);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        'Unable to load reports.'
      );

    } finally {
      setLoading(false);
    }

  };


  // LOAD WHEN PERIOD CHANGES

  useEffect(() => {
    loadReports();
  }, [period]);


  const handleExport = () => {

    if (!report) return;

    try {
      setExporting(true);

      const summary = report.summary || {};
      const monthly = report.monthly || [];
      const categories = report.categories || [];

      const rows = [
        ['EXPENSETRACK FINANCIAL REPORT'],
        ['Report Period', periodLabels[period]],
        [],
        ['FINANCIAL SUMMARY'],
        ['Metric', 'Amount'],
        ['Total Income', summary.income || 0],
        ['Total Expenses', summary.expense || 0],
        ['Net Savings', summary.savings || 0],
        [],
        ['MONTHLY COMPARISON'],
        ['Month', 'Income', 'Expenses', 'Savings'],
        ...monthly.map(item => [
          `${item.month} ${item.year}`,
          item.income,
          item.expense,
          item.savings
        ]),
        [],
        ['CATEGORY-WISE EXPENSES'],
        ['Category', 'Amount', 'Percentage'],
        ...categories.map(item => [
          item.name,
          item.amount,
          `${item.percentage}%`
        ])
      ];

      const csv = rows
        .map(row =>
          row.map(value =>
            `"${String(value ?? '').replace(/"/g, '""')}"`
          ).join(',')
        )
        .join('\n');

      const blob = new Blob(
        ['\uFEFF' + csv],
        { type: 'text/csv;charset=utf-8;' }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = `expensetrack-report-${period}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

    } catch (err) {
      setError('Unable to export report.');
    } finally {
      setExporting(false);
    }

  };

  if (loading) {
    return (
      <div className="content-page reports-page">

        <div className="page-title-row">
          <div>
            <div className="eyebrow">
              YOUR FINANCIAL STORY
            </div>

            <h1>Reports & analytics</h1>
          </div>
        </div>

        <div className="panel report-state">
          <LoaderCircle size={27} className="report-loader" />
          <p>Preparing your financial reports...</p>
        </div>

      </div>
    );
  }


  if (error && !report) {
    return (
      <div className="content-page reports-page">

        <div className="page-title-row">
          <div>
            <div className="eyebrow">
              YOUR FINANCIAL STORY
            </div>

            <h1>Reports & analytics</h1>
          </div>
        </div>

        <div className="panel report-error">
          <AlertCircle size={22} />

          <p>{error}</p>

          <button
            type="button"
            className="secondary-button"
            onClick={loadReports}
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>

      </div>
    );
  }

  const summary = report?.summary || {};
  const monthly = report?.monthly || [];
  const categories = report?.categories || [];

  const totalIncome = Number(summary.income) || 0;
  const totalExpense = Number(summary.expense) || 0;
  const netSavings = Number(summary.savings) || 0;

  return (
    <div className="content-page reports-page">

      {/* PAGE HEADER */}

      <div className="page-title-row">

        <div>
          <div className="eyebrow">
            YOUR FINANCIAL STORY
          </div>

          <h1>Reports & analytics</h1>
        </div>

        <button
          type="button"
          className="secondary-button report-export-button"
          onClick={handleExport}
          disabled={exporting}
        >
          <Download size={16} />

          {exporting ? 'Exporting...' : 'Export report'}
        </button>

      </div>


      {/* PAGE ERROR */}

      {error && (
        <div className="report-inline-error">
          <AlertCircle size={16} />
          {error}
        </div>
      )}


      {/* PERIOD FILTER */}

      <div className="report-period-toolbar">

        <div>
          <span>REPORTING PERIOD</span>
          <strong>{periodLabels[period]}</strong>
        </div>

        <label className="report-period-select">

          <CalendarDays size={16} />

          <select
            value={period}
            onChange={event => setPeriod(event.target.value)}
          >
            <option value="6months">Last 6 months</option>
            <option value="12months">Last 12 months</option>
            <option value="thisyear">This year</option>
          </select>

        </label>

      </div>


      <div className="report-summary-grid">

        {/* TOTAL INCOME */}

        <div className="panel report-stat">

          <div className="report-stat-heading">
            <span>Total income</span>

            <div className="report-stat-icon income-icon">
              <TrendingUp size={19} />
            </div>
          </div>

          <strong>{money(totalIncome)}</strong>

          <small className={
            summary.incomeChange < 0
              ? 'negative'
              : 'positive'
          }>
            {getChangeText(summary.incomeChange)}
          </small>

        </div>


        {/* TOTAL EXPENSES */}

        <div className="panel report-stat">

          <div className="report-stat-heading">
            <span>Total expenses</span>

            <div className="report-stat-icon expense-icon">
              <TrendingDown size={19} />
            </div>
          </div>

          <strong>{money(totalExpense)}</strong>

          <small className={
            summary.expenseChange > 0
              ? 'negative'
              : 'positive'
          }>
            {getChangeText(summary.expenseChange, true)}
          </small>

        </div>


        {/* NET SAVINGS */}

        <div className="panel report-stat">

          <div className="report-stat-heading">
            <span>Net savings</span>

            <div className="report-stat-icon savings-icon">
              <PiggyBank size={19} />
            </div>
          </div>

          <strong className={
            netSavings < 0 ? 'negative-text' : ''
          }>
            {money(netSavings)}
          </strong>

          <small className={
            summary.savingsChange < 0
              ? 'negative'
              : 'positive'
          }>
            {getChangeText(summary.savingsChange)}
          </small>

        </div>

      </div>
      <div className="panel report-chart-panel">

        <div className="panel-heading">

          <div>
            <h3>Income vs expenses</h3>

            <p>
              Monthly financial comparison · {periodLabels[period]}
            </p>
          </div>

          <div className="report-heading-icon">
            <BarChart3 size={20} />
          </div>

        </div>


        {monthly.length > 0 ? (

          <div className="report-chart">

            <ResponsiveContainer width="100%" height="100%">

              <BarChart
                data={monthly}
                barGap={8}
                margin={{
                  top: 10,
                  right: 10,
                  left: 0,
                  bottom: 0
                }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: '#9298a8',
                    fontSize: 12
                  }}
                  dy={8}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: '#9298a8',
                    fontSize: 11
                  }}
                  tickFormatter={value =>
                    `₹${value / 1000}k`
                  }
                />

                <Tooltip
                  formatter={value => money(value)}
                  labelFormatter={(label, payload) => {
                    const year = payload?.[0]?.payload?.year;
                    return year ? `${label} ${year}` : label;
                  }}
                  contentStyle={{
                    border: '1px solid #edf0f5',
                    borderRadius: 12,
                    fontSize: 12
                  }}
                />

                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{
                    fontSize: 12,
                    paddingBottom: 15
                  }}
                />

                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#22a699"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={35}
                />

                <Bar
                  dataKey="expense"
                  name="Expenses"
                  fill="#8b83ff"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={35}
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

        ) : (

          <div className="report-chart-empty">
            No monthly transaction data available.
          </div>

        )}

      </div>

      <div className="report-analysis-grid">


        {/* CATEGORY PIE CHART */}

        <div className="panel report-chart-panel">

          <div className="panel-heading">

            <div>
              <h3>Expense by category</h3>

              <p>
                Category-wise spending breakdown
              </p>
            </div>

            <div className="report-heading-icon">
              <PieIcon size={20} />
            </div>

          </div>


          {categories.length > 0 ? (

            <>

              <div className="report-pie-chart">

                <ResponsiveContainer width="100%" height="100%">

                  <PieChart>

                    <Pie
                      data={categories}
                      dataKey="amount"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={3}
                    >

                      {categories.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={chartColors[index % chartColors.length]}
                        />
                      ))}

                    </Pie>

                    <Tooltip
                      formatter={value => money(value)}
                      contentStyle={{
                        border: '1px solid #edf0f5',
                        borderRadius: 12,
                        fontSize: 12
                      }}
                    />

                    <Legend
                      verticalAlign="bottom"
                      iconType="circle"
                      wrapperStyle={{
                        fontSize: 11
                      }}
                    />

                  </PieChart>

                </ResponsiveContainer>

              </div>


              {/* CATEGORY LIST */}

              <div className="report-category-list">

                {categories.map((item, index) => (

                  <div
                    className="report-category-item"
                    key={item.name}
                  >

                    <div className="report-category-name">

                      <i
                        style={{
                          background: chartColors[
                            index % chartColors.length
                          ]
                        }}
                      />

                      <span>{item.name}</span>

                    </div>

                    <div className="report-category-value">

                      <strong>{money(item.amount)}</strong>

                      <small>
                        {item.percentage}%
                      </small>

                    </div>

                  </div>

                ))}

              </div>

            </>

          ) : (

            <div className="report-chart-empty">
              No expense categories found for this period.
            </div>

          )}

        </div>


        {/* SAVINGS TREND */}

        <div className="panel report-chart-panel">

          <div className="panel-heading">

            <div>
              <h3>Monthly savings trend</h3>

              <p>
                Income minus expenses
              </p>
            </div>

            <div className="report-heading-icon savings-icon">
              <Wallet size={20} />
            </div>

          </div>


          {monthly.length > 0 ? (

            <div className="report-trend-chart">

              <ResponsiveContainer width="100%" height="100%">

                <LineChart
                  data={monthly}
                  margin={{
                    top: 15,
                    right: 12,
                    left: 5,
                    bottom: 5
                  }}
                >

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#edf0f5"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#9298a8',
                      fontSize: 11
                    }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: '#9298a8',
                      fontSize: 10
                    }}
                    tickFormatter={value =>
                      `₹${value / 1000}k`
                    }
                  />

                  <Tooltip
                    formatter={value => money(value)}
                    contentStyle={{
                      border: '1px solid #edf0f5',
                      borderRadius: 12,
                      fontSize: 12
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="savings"
                    name="Net savings"
                    stroke="#635bdb"
                    strokeWidth={3}
                    dot={{
                      r: 4,
                      fill: '#635bdb'
                    }}
                    activeDot={{ r: 6 }}
                  />

                </LineChart>

              </ResponsiveContainer>

            </div>

          ) : (

            <div className="report-chart-empty">
              No savings data available.
            </div>

          )}

          <div className="report-trend-summary">

            <span>Net savings for selected period</span>

            <strong className={
              netSavings < 0 ? 'negative-text' : ''
            }>
              {money(netSavings)}
            </strong>

          </div>

        </div>

      </div>

    </div>
  );
}
