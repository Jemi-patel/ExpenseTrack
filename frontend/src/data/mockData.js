export const initialTransactions = [
  { id: 1, title: 'Grocery shopping', category: 'Food & Dining', date: '2026-12-17', amount: 2450, type: 'expense', method: 'UPI', icon: 'ShoppingBasket' },
  { id: 2, title: 'Monthly salary', category: 'Salary', date: '2026-12-16', amount: 42000, type: 'income', method: 'Bank', icon: 'Wallet' },
  { id: 3, title: 'Petrol', category: 'Transport', date: '2026-12-15', amount: 1200, type: 'expense', method: 'UPI', icon: 'CarFront' },
  { id: 4, title: 'Netflix subscription', category: 'Entertainment', date: '2026-12-14', amount: 649, type: 'expense', method: 'Card', icon: 'Clapperboard' },
  { id: 5, title: 'Freelance project', category: 'Other Income', date: '2026-12-12', amount: 6500, type: 'income', method: 'Bank', icon: 'BriefcaseBusiness' },
  { id: 6, title: 'Electricity bill', category: 'Bills & Utilities', date: '2026-12-10', amount: 1850, type: 'expense', method: 'UPI', icon: 'Zap' },
  { id: 7, title: 'Coffee with friends', category: 'Food & Dining', date: '2026-12-09', amount: 420, type: 'expense', method: 'Cash', icon: 'Coffee' },
]
export const budgetData = [
  { name: 'Food & Dining', spent: 6200, limit: 8000, color: '#6c63ff' },
  { name: 'Transport', spent: 3100, limit: 5000, color: '#22a699' },
  { name: 'Shopping', spent: 4800, limit: 6000, color: '#f3a847' },
  { name: 'Bills & Utilities', spent: 3900, limit: 4500, color: '#e87979' },
]
export const weeklyData = [
  { day: 'Mon', income: 0, expense: 900 }, { day: 'Tue', income: 0, expense: 1400 },
  { day: 'Wed', income: 0, expense: 650 }, { day: 'Thu', income: 0, expense: 2100 },
  { day: 'Fri', income: 0, expense: 1200 }, { day: 'Sat', income: 6500, expense: 1750 },
  { day: 'Sun', income: 0, expense: 850 },
]