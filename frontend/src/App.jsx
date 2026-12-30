
import { useCallback, useMemo, useState, useEffect } from 'react';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Categories from './pages/Categories';
import Reports from './pages/Reports';
import SavingsGoals from './pages/SavingsGoals';
import Settings from './pages/Settings';

import AddTransactionModal from './components/AddTransactionModal';
import AuthPage from './components/AuthPage';

import api from './services/api';

import './styles/toast.css';

export default function App() {


  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);

  const [activePage, setActivePage] = useState('Dashboard');

  const [showAdd, setShowAdd] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');

  // NOTIFICATION
 
  const showNotice = useCallback((message) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = setTimeout(() => {
      setNotice('');
    }, 3000);

    return () => clearTimeout(timer);
  }, [notice]);

  const loadTransactions = useCallback(async () => {
    setTransactionsLoading(true);

    try {
      const response = await api.get('/transactions');

      setTransactions(response.data.data || []);

    } catch (error) {

      if (error.response?.status === 401) {
        localStorage.removeItem('expensetrack_token');
        localStorage.removeItem('expensetrack_user');
        setUser(null);
      } else {
        showNotice(
          error.response?.data?.message ||
          'Could not load transactions.'
        );
      }

    } finally {
      setTransactionsLoading(false);
    }
  }, [showNotice]);

  // AUTHENTICATION CHECK

  useEffect(() => {

    const token = localStorage.getItem('expensetrack_token');

    if (!token) {
      setAuthChecked(true);
      return;
    }

    api.get('/auth/me')
      .then((response) => {
        setUser(response.data.user);
      })
      .catch(() => {
        localStorage.removeItem('expensetrack_token');
        localStorage.removeItem('expensetrack_user');
      })
      .finally(() => {
        setAuthChecked(true);
      });

  }, []);

  useEffect(() => {
    if (user) {
      loadTransactions();
    }
  }, [user, loadTransactions]);

  const totals = useMemo(() => {

    const validTransactions = transactions.filter(
      transaction =>
        transaction && typeof transaction === 'object'
    );

    const income = validTransactions
      .filter(transaction => transaction.type === 'income')
      .reduce(
        (sum, transaction) =>
          sum + Number(transaction.amount || 0),
        0
      );

    const expense = validTransactions
      .filter(transaction => transaction.type === 'expense')
      .reduce(
        (sum, transaction) =>
          sum + Number(transaction.amount || 0),
        0
      );

    return {
      income,
      expense,
      balance: income - expense
    };

  }, [transactions]);

  // ADD TRANSACTION

  const addTransaction = useCallback(async (item) => {

    try {
      const response = await api.post('/transactions', item);

      setTransactions(previous => [
        response.data.data,
        ...previous
      ]);

      setShowAdd(false);

      showNotice('Transaction added successfully');

    } catch (error) {

      showNotice(
        error.response?.data?.message ||
        'Could not save transaction.'
      );

    }

  }, [showNotice]);


  const updateTransaction = useCallback(async (item) => {

    if (!editingTransaction) return;

    try {
      const response = await api.put(
        `/transactions/${editingTransaction.id}`,
        item
      );

      setTransactions(previous =>
        previous.map(transaction =>
          transaction?.id === editingTransaction.id
            ? response.data.data
            : transaction
        )
      );

      setEditingTransaction(null);

      showNotice('Transaction updated successfully');

    } catch (error) {

      showNotice(
        error.response?.data?.message ||
        'Could not update transaction.'
      );

    }

  }, [editingTransaction, showNotice]);

  const deleteTransaction = useCallback(async (id) => {

    try {
      await api.delete(`/transactions/${id}`);

      setTransactions(previous =>
        previous.filter(transaction => transaction?.id !== id)
      );

      showNotice('Transaction deleted successfully');

    } catch (error) {

      showNotice(
        error.response?.data?.message ||
        'Could not delete transaction.'
      );

    }

  }, [showNotice]);

  const handleAuthenticated = (authenticatedUser) => {
    setUser(authenticatedUser);
    showNotice('Welcome to ExpenseTrack');
  };


  const handleLogout = () => {

    localStorage.removeItem('expensetrack_token');
    localStorage.removeItem('expensetrack_user');

    setUser(null);
    setTransactions([]);

    setActivePage('Dashboard');

    setShowAdd(false);
    setEditingTransaction(null);
  };

  const handleNavigate = (page) => {
    setActivePage(page);
    setSearch('');
  };

  if (!authChecked) {
    return (
      <div className="auth-loading">
        Loading ExpenseTrack...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthPage
        onAuthenticated={handleAuthenticated}
      />
    );
  }


  const pages = {

    Dashboard: (
      <Dashboard
        transactions={transactions}
        totals={totals}
        onAdd={() => setShowAdd(true)}
      />
    ),

    Transactions: (
      <Transactions
        transactions={transactions}
        onAdd={() => setShowAdd(true)}
        onDelete={deleteTransaction}
        onEdit={setEditingTransaction}
        search={search}
      />
    ),

    Budgets: <Budgets />,

    Categories: <Categories />,

    Reports: (
      <Reports
        transactions={transactions}
      />
    ),

    'Savings Goals': <SavingsGoals />,

    Settings: (
  <Settings
    user={user}
    onUserUpdated={(updatedUser) => setUser(updatedUser)}
  />
),
  };

  return (
    <div className="app-shell">

      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
      />

      <main className="main-area">

        <Header
          activePage={activePage}
          search={search}
          setSearch={setSearch}
          onAdd={() => setShowAdd(true)}
          user={user}
          onLogout={handleLogout}
        />

        <div className="page-content">

          {transactionsLoading && transactions.length === 0 ? (

            <div className="loading-state">
              Loading your transactions...
            </div>

          ) : (

            pages[activePage] || pages.Dashboard

          )}

        </div>

      </main>

      {(showAdd || editingTransaction) && (

        <AddTransactionModal
          onClose={() => {
            setShowAdd(false);
            setEditingTransaction(null);
          }}

          onSave={
            editingTransaction
              ? updateTransaction
              : addTransaction
          }

          initialData={editingTransaction}
        />

      )}


      {/* TOAST NOTIFICATION */}
  

      {notice && (
        <div className="toast">
          {notice}
        </div>
      )}

    </div>
  );
}
