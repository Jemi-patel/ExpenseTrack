
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Plus,
  Sparkles,
} from 'lucide-react';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

import StatCard from '../components/StatCard';
import TransactionTable from '../components/TransactionTable';


import { useEffect, useState } from 'react';
import api from '../services/api';

import { weeklyData } from '../data/mockData';
import '../styles/dashboard.css';

const money = (n) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n || 0);

const chartData = [
  { name: 'Food', value: 6200, color: '#6c63ff' },
  { name: 'Transport', value: 3100, color: '#22a699' },
  { name: 'Shopping', value: 4800, color: '#f3a847' },
  { name: 'Bills', value: 3900, color: '#e87979' },
  { name: 'Other', value: 2200, color: '#a7a4c9' },
];

export default function Dashboard({ transactions = [], totals, onAdd }) {
  const [budgets, setBudgets] = useState([]);
const [budgetLoading, setBudgetLoading] = useState(true);

useEffect(() => {
  const loadBudgets = async () => {
    try {
      const response = await api.get('/budgets');

      setBudgets(response.data.data || []);
    } catch (error) {
      console.error('Failed to load budgets:', error);
      setBudgets([]);
    } finally {
      setBudgetLoading(false);
    }
  };

  loadBudgets();
}, []);

const currentMonth = new Date().toISOString().slice(0, 7);

const currentMonthBudgets = budgets.filter(
  budget => budget.month === currentMonth
);

const limit = currentMonthBudgets.reduce(
  (sum, budget) => sum + Number(budget.limit ?? budget.amount ?? 0),
  0
);

const spent = currentMonthBudgets.reduce(
  (sum, budget) => sum + Number(budget.spent || 0),
  0
);

// Allow negative remaining amount when over budget.
const remaining = limit - spent;

const budgetPercentage =
  limit > 0 ? Math.min(100, (spent / limit) * 100) : 0;

  const totalCategorySpending = chartData.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const categoryPercentage = (value) =>
    totalCategorySpending > 0
      ? Math.round((value / totalCategorySpending) * 100)
      : 0;

  return (
    <div className="dashboard-page">

      {/* Welcome Section */}
      <div className="welcome-row">
        <div>
          <h1>
            Hello, Jemi
          </h1>
          
        </div>

        <div className="welcome-actions">
          <button className="secondary-button">
            <CalendarDays size={16} />
            This month
            <span>⌄</span>
          </button>

          <button className="primary-button" onClick={onAdd}>
            <Plus size={17} />
            Add transaction
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="stats-grid">
        <StatCard
          title="Total balance"
          amount={money(totals?.balance)}
          change="8.2%"
          direction="up"
          type="balance"
        />

        <StatCard
          title="Total income"
          amount={money(totals?.income)}
          change="12.5%"
          direction="up"
          type="income"
        />

        <StatCard
          title="Total expenses"
          amount={money(totals?.expense)}
          change="3.1%"
          direction="down"
          type="expense"
        />

       <StatCard
  title="Budget remaining"
  amount={budgetLoading ? 'Loading...' : money(remaining)}
  change={remaining < 0 ? 'Over budget' : 'On track'}
  direction={remaining < 0 ? 'down' : 'up'}
  type="saved"
/>
      </div>

      {/* Main Dashboard Grid */}
      <div className="dashboard-grid">

        {/* Spending Overview */}
        <section className="panel spending-panel">
          <div className="panel-heading">
            <div>
              <h3>Spending overview</h3>
             
            </div>

            <button className="text-button">
              This week <span>⌄</span>
            </button>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-income" />
              Income
            </span>

            <span>
              <i className="legend-expense" />
              Expenses
            </span>
          </div>

          <div className="area-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={weeklyData}
                margin={{ top: 10, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="expenseFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#6c63ff"
                      stopOpacity={0.18}
                    />
                    <stop
                      offset="100%"
                      stopColor="#6c63ff"
                      stopOpacity={0}
                    />
                  </linearGradient>

                  <linearGradient
                    id="incomeFill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#22a699"
                      stopOpacity={0.18}
                    />
                    <stop
                      offset="100%"
                      stopColor="#22a699"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#edf0f5"
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9298a8', fontSize: 12 }}
                  dy={10}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#9298a8', fontSize: 11 }}
                  tickFormatter={(value) => `₹${value / 1000}k`}
                />

                <Tooltip
                  formatter={(value) => money(value)}
                  contentStyle={{
                    border: '1px solid #edf0f5',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#22a699"
                  strokeWidth={2.5}
                  fill="url(#incomeFill)"
                />

                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#6c63ff"
                  strokeWidth={2.5}
                  fill="url(#expenseFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Monthly Budget */}
        <section className="panel budget-panel">
          <div className="panel-heading">
            <div>
              <h3>Monthly budget</h3>
              <p>
  {new Date().toLocaleString('en-IN', {
    month: 'long',  
    year: 'numeric'
  })}
</p>
            </div>

            <button className="more-button">•••</button>
          </div>

          <div className="budget-summary">
            <div>
              <strong>{money(spent)}</strong>
              <span>of {money(limit)} spent</span>
            </div>

            <div
              className="budget-ring"
              style={{ '--progress': `${budgetPercentage}%` }}
            >
              <div>
                <strong>{Math.round(budgetPercentage)}%</strong>
                <small>used</small>
              </div>
            </div>
          </div>

          <div className="budget-progress">
            <div>
              <span>Overall spending</span>
              <strong>{money(remaining)} left</strong>
            </div>

            <div className="progress-track">
              <i style={{ width: `${budgetPercentage}%` }} />
            </div>
          </div>

          <button className="panel-link">
            Manage budgets <ArrowRight size={15} />
          </button>
        </section>
      </div>

      {/* Lower Dashboard Grid */}
      <div className="dashboard-grid lower-grid">

        {/* Recent Transactions */}
        <section className="panel transactions-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent transactions</h3>
        
            </div>

            <button className="text-button">
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          <TransactionTable
            transactions={transactions}
            compact
          />
        </section>

        {/* Spending by Category */}
        <section className="panel categories-panel">
          <div className="panel-heading">
            <div>
              <h3>Spending by category</h3>
             
            </div>

            <button className="more-button">•••</button>
          </div>

          <div className="category-chart">
            <div className="donut-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    dataKey="value"
                    innerRadius={48}
                    outerRadius={68}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {chartData.map((item) => (
                      <Cell
                        key={item.name}
                        fill={item.color}
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div className="donut-center">
                <strong>{money(totalCategorySpending)}</strong>
                <small>Total spent</small>
              </div>
            </div>

            <div className="category-legend">
              {chartData.slice(0, 4).map((item) => (
                <div key={item.name}>
                  <span>
                    <i style={{ background: item.color }} />
                    {item.name}
                  </span>

                  <strong>{categoryPercentage(item.value)}%</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      
    
    </div>
  );
}
