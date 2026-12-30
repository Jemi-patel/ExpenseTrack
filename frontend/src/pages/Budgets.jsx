
import { useEffect, useMemo, useState } from 'react';

import {
  Plus,
  WalletCards,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  AlertCircle,
  LoaderCircle,
  CheckCircle2
} from 'lucide-react';

import api from '../services/api';
import '../styles/budgets.css';

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(value) || 0);

const getCurrentMonth = () => {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}`;
};

const formatMonth = (month) => {
  if (!month) return '';

  const [year, monthNumber] = month.split('-');

  return new Date(
    Number(year),
    Number(monthNumber) - 1
  ).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });
};

const emptyForm = (month) => ({
  name: '',
  amount: '',
  month,
  color: '#6c63ff'
});




export default function Budgets() {

  // DATA
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);

  // LOADING
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // MONTH FILTER
  const [selectedMonth, setSelectedMonth] = useState(
    getCurrentMonth()
  );

  // MODALS
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [deletingBudget, setDeletingBudget] = useState(null);

  // ACTION MENU
  const [openMenuId, setOpenMenuId] = useState(null);

  // FORM
  const [form, setForm] = useState(
    emptyForm(getCurrentMonth())
  );

  // MESSAGES
  const [error, setError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('success');

  const loadBudgets = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/budgets');

      setBudgets(response.data.data || []);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load budgets.'
      );
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      setCategoriesLoading(true);
      setCategoryError('');

      const response = await api.get('/categories'); 

      setCategories(response.data.data || []);

    } catch (err) {
      setCategoryError(
        err.response?.data?.message ||
        'Unable to load categories.'
      );
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    loadBudgets();
    loadCategories();
  }, []);

  useEffect(() => {
    if (!feedback) return undefined;

    const timer = setTimeout(() => {
      setFeedback('');
    }, 3000);

    return () => clearTimeout(timer);
  }, [feedback]);

  const expenseCategories = useMemo(() => {
    return categories.filter(category =>
      category.type === 'expense' ||
      category.type === 'both'
    );
  }, [categories]);

  const monthlyBudgets = useMemo(() => {
    return budgets.filter(
      budget => budget.month === selectedMonth
    );
  }, [budgets, selectedMonth]);

  const summary = useMemo(() => {

    const totalLimit = monthlyBudgets.reduce(
      (sum, budget) =>
        sum + Number(budget.limit || 0),
      0
    );

    const totalSpent = monthlyBudgets.reduce(
      (sum, budget) =>
        sum + Number(budget.spent || 0),
      0
    );

    const remaining = totalLimit - totalSpent;

    const percentage = totalLimit > 0
      ? Math.round((totalSpent / totalLimit) * 100)
      : 0;

    return {
      totalLimit,
      totalSpent,
      remaining,
      percentage
    };

  }, [monthlyBudgets]);


  const updateForm = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));
  };

  const openCreateModal = () => {

    setEditingBudget(null);

    setForm({
      ...emptyForm(selectedMonth),
      name: expenseCategories[0]?.name || ''
    });

    setError('');
    setCategoryError('');
    setShowBudgetModal(true);
    setOpenMenuId(null);
  };

  const openEditModal = (budget) => {

    setEditingBudget(budget);

    setForm({
      name: budget.name,
      amount: String(budget.limit),
      month: budget.month,
      color: budget.color || '#6c63ff'
    });

    setError('');
    setCategoryError('');
    setShowBudgetModal(true);
    setOpenMenuId(null);
  };

  const closeBudgetModal = () => {
    if (saving) return;

    setShowBudgetModal(false);
    setEditingBudget(null);
    setError('');
    setCategoryError('');
  };

  const saveBudget = async (event) => {
    event.preventDefault();

    setError('');

    if (!form.name) {
      setError('Please select an expense category.');
      return;
    }

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid budget amount greater than zero.');
      return;
    }

    if (!form.month) {
      setError('Please select a month.');
      return;
    }

    const payload = {
      name: form.name,
      amount,
      month: form.month,
      color: form.color
    };

    try {
      setSaving(true);

      let response;

      if (editingBudget) {

        response = await api.put(
          `/budgets/${editingBudget.id}`,
          payload
        );

        setBudgets(previous =>
          previous.map(budget =>
            budget.id === editingBudget.id
              ? response.data.data
              : budget
          )
        );

        setFeedback('Budget updated successfully');

      } else {

        response = await api.post(
          '/budgets',
          payload
        );

        setBudgets(previous => [
          response.data.data,
          ...previous
        ]);

        setFeedback('Budget created successfully');
      }

      setFeedbackType('success');
      setSelectedMonth(form.month);
      setShowBudgetModal(false);
      setEditingBudget(null);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        'Unable to save budget.'
      );

    } finally {
      setSaving(false);
    }
  };

  const openDeleteModal = (budget) => {
    setDeletingBudget(budget);
    setOpenMenuId(null);
  };

  const confirmDelete = async () => {
    if (!deletingBudget) return;

    try {
      setDeleting(true);

      await api.delete(
        `/budgets/${deletingBudget.id}`
      );

      setBudgets(previous =>
        previous.filter(
          budget => budget.id !== deletingBudget.id
        )
      );

      setDeletingBudget(null);
      setFeedback('Budget deleted successfully');
      setFeedbackType('success');

    } catch (err) {

      setFeedback(
        err.response?.data?.message ||
        'Unable to delete budget.'
      );

      setFeedbackType('error');

    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="content-page">
        <div className="panel budget-message">
          <LoaderCircle className="budget-loader" size={24} />
          <p>Loading your budgets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="content-page">

      {/* PAGE HEADER */}

      <div className="page-title-row">
        <div>
          <div className="eyebrow">
            PLAN YOUR SPENDING
          </div>

          <h1>Budgets</h1>

          <p>Manage your monthly category budgets.</p>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openCreateModal}
        >
          <Plus size={17} />
          Create budget
        </button>
      </div>


      {/* SUCCESS / ERROR MESSAGE */}

      {feedback && (
        <div className={`budget-feedback ${feedbackType}`}>
          {feedbackType === 'success'
            ? <CheckCircle2 size={17} />
            : <AlertCircle size={17} />
          }

          {feedback}
        </div>
      )}


      {/* PAGE ERROR */}

      {error && !showBudgetModal && (
        <div className="panel budget-error">
          <AlertCircle size={18} />
          {error}

          <button type="button" onClick={loadBudgets}>
            Retry
          </button>
        </div>
      )}


      {!error && (
        <>

          {/* MONTH FILTER */}

          <div className="budget-month-selector">
            <label htmlFor="budget-month">
              Select month
            </label>

            <input
              id="budget-month"
              type="month"
              value={selectedMonth}
              onChange={event =>
                setSelectedMonth(event.target.value)
              }
            />
          </div>


          {/* MONTHLY SUMMARY */}

          <div className="budget-hero">
            <div>
              <span>
                {formatMonth(selectedMonth).toUpperCase()}
                {' · TOTAL MONTHLY BUDGET'}
              </span>

              <h2>{money(summary.totalLimit)}</h2>

              <p>
                You've used {money(summary.totalSpent)}
                {' of your planned budget.'}
              </p>

              {summary.remaining < 0 && (
                <p className="budget-exceeded-text">
                  You exceeded your total budget by{' '}
                  {money(Math.abs(summary.remaining))}.
                </p>
              )}
            </div>

            <div className="budget-hero-stat">
              <strong>{summary.percentage}%</strong>
              <span>budget used</span>
            </div>
          </div>


          {/* SUMMARY CARDS */}

          <div className="budget-summary-grid">

            <div className="panel budget-summary-card">
              <span>Total budget</span>
              <strong>{money(summary.totalLimit)}</strong>
            </div>

            <div className="panel budget-summary-card">
              <span>Total spent</span>
              <strong>{money(summary.totalSpent)}</strong>
            </div>

            <div className="panel budget-summary-card">
              <span>Remaining</span>

              <strong className={
                summary.remaining < 0 ? 'over-budget-text' : ''
              }>
                {money(Math.abs(summary.remaining))}
                {summary.remaining < 0 ? ' exceeded' : ''}
              </strong>
            </div>

          </div>


          {/* BUDGET CARDS HEADING */}

          <div className="budget-section-heading">
            <div>
              <h3>Category budgets</h3>

              <p>
                {monthlyBudgets.length} budgets for{' '}
                {formatMonth(selectedMonth)}
              </p>
            </div>
          </div>


          {/* BUDGET CARDS */}

          {monthlyBudgets.length > 0 ? (

            <div className="budget-cards">

              {monthlyBudgets.map(budget => {

                const limit = Number(budget.limit) || 0;
                const spent = Number(budget.spent) || 0;

                const percentage = limit > 0
                  ? Math.round((spent / limit) * 100)
                  : 0;

                const exceeded = spent > limit;

                const remaining = Math.max(0, limit - spent);

                const color = budget.color || '#6c63ff';

                return (
                  <div
                    className="panel budget-detail-card"
                    key={budget.id}
                  >

                    <div className="budget-card-head">

                      <div
                        className="budget-color-icon"
                        style={{
                          background: `${color}18`,
                          color
                        }}
                      >
                        <WalletCards size={19} />
                      </div>

                      {/* ACTION MENU */}

                      <div className="budget-card-actions">

                        <button
                          type="button"
                          className="budget-menu-button"
                          title="Budget options"
                          onClick={() =>
                            setOpenMenuId(
                              openMenuId === budget.id
                                ? null
                                : budget.id
                            )
                          }
                        >
                          <MoreHorizontal size={20} />
                        </button>

                        {openMenuId === budget.id && (
                          <div className="budget-action-menu">

                            <button
                              type="button"
                              onClick={() =>
                                openEditModal(budget)
                              }
                            >
                              <Pencil size={15} />
                              Edit budget
                            </button>

                            <button
                              type="button"
                              className="budget-delete-menu-item"
                              onClick={() =>
                                openDeleteModal(budget)
                              }
                            >
                              <Trash2 size={15} />
                              Delete budget
                            </button>

                          </div>
                        )}

                      </div>
                    </div>


                    <h3>{budget.name}</h3>

                    <div className="budget-numbers">
                      <strong>{money(spent)}</strong>
                      <span>of {money(limit)}</span>
                    </div>


                    {/* PROGRESS BAR */}

                    <div className="progress-track">
                      <i
                        style={{
                          width: `${Math.min(100, percentage)}%`,
                          background: exceeded ? '#e05252' : color
                        }}
                      />
                    </div>


                    {/* BUDGET FOOT */}

                    <div className="budget-foot">

                      <span className={
                        exceeded ? 'over-budget-text' : ''
                      }>
                        {percentage}% used
                      </span>

                      <strong className={
                        exceeded ? 'over-budget-text' : ''
                      }>
                        {exceeded
                          ? `${money(spent - limit)} exceeded`
                          : `${money(remaining)} left`
                        }
                      </strong>

                    </div>

                    {exceeded && (
                      <div className="budget-warning">
                        <AlertCircle size={14} />
                        Budget limit exceeded
                      </div>
                    )}

                  </div>
                );
              })}

            </div>

          ) : (

            /* EMPTY STATE */

            <div className="panel budget-empty">

              <WalletCards size={40} />

              <h3>No budgets found</h3>

              <p>
                You haven't created any budgets for{' '}
                {formatMonth(selectedMonth)}.
              </p>

              <button
                type="button"
                className="primary-button"
                onClick={openCreateModal}
              >
                <Plus size={16} />
                Create your first budget
              </button>

            </div>
          )}

        </>
      )}

      {showBudgetModal && (
        <div
          className="budget-modal-backdrop"
          onMouseDown={event => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              closeBudgetModal();
            }
          }}
        >

          <form
            className="budget-form-modal"
            onSubmit={saveBudget}
          >

            <div className="budget-modal-header">
              <div>
                <span className="eyebrow">
                  PLAN YOUR SPENDING
                </span>

                <h2>
                  {editingBudget
                    ? 'Edit budget'
                    : 'Create budget'
                  }
                </h2>
              </div>

              <button
                type="button"
                className="budget-modal-close"
                onClick={closeBudgetModal}
                disabled={saving}
              >
                <X size={19} />
              </button>
            </div>


            {/* CATEGORY */}

            <label className="budget-form-label">
              Expense category

              <select
                required
                value={form.name}
                onChange={event =>
                  updateForm('name', event.target.value)
                }
                disabled={
                  categoriesLoading ||
                  expenseCategories.length === 0
                }
              >
                {categoriesLoading ? (
                  <option value="">
                    Loading categories...
                  </option>
                ) : expenseCategories.length === 0 ? (
                  <option value="">
                    No expense categories available
                  </option>
                ) : (
                  <>
                    {!expenseCategories.some(
                      category => category.name === form.name
                    ) && form.name && (
                      <option value={form.name}>
                        {form.name}
                      </option>
                    )}

                    <option value="">
                      Select category
                    </option>

                    {expenseCategories.map(category => (
                      <option
                        key={category.id}
                        value={category.name}
                      >
                        {category.name}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </label>


            {/* AMOUNT */}

            <label className="budget-form-label">
              Monthly budget amount (₹)

              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                placeholder="Enter budget amount"
                value={form.amount}
                onChange={event =>
                  updateForm('amount', event.target.value)
                }
              />
            </label>


            {/* MONTH */}

            <label className="budget-form-label">
              Budget month

              <input
                type="month"
                required
                value={form.month}
                onChange={event =>
                  updateForm('month', event.target.value)
                }
              />
            </label>


            {/* COLOR */}

            <label className="budget-form-label budget-color-label">
              Budget color

              <div className="budget-color-input-wrap">
                <input
                  type="color"
                  value={form.color}
                  onChange={event =>
                    updateForm('color', event.target.value)
                  }
                />

                <span>{form.color.toUpperCase()}</span>
              </div>
            </label>


            {/* FORM ERRORS */}

            {(error || categoryError) && (
              <div className="budget-form-error">
                <AlertCircle size={16} />
                {error || categoryError}
              </div>
            )}


            {/* BUTTONS */}

            <div className="budget-modal-actions">

              <button
                type="button"
                className="budget-cancel-button"
                onClick={closeBudgetModal}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={
                  saving ||
                  categoriesLoading ||
                  expenseCategories.length === 0
                }
              >
                {saving
                  ? 'Saving...'
                  : editingBudget
                    ? 'Update budget'
                    : 'Create budget'
                }
              </button>

            </div>

          </form>
        </div>
      )}

      {deletingBudget && (
        <div
          className="budget-modal-backdrop"
          onMouseDown={event => {
            if (
              event.target === event.currentTarget &&
              !deleting
            ) {
              setDeletingBudget(null);
            }
          }}
        >

          <div className="budget-delete-modal">

            <div className="budget-delete-icon">
              <Trash2 size={24} />
            </div>

            <h2>Delete budget?</h2>

            <p>
              Are you sure you want to delete the{' '}
              <strong>{deletingBudget.name}</strong> budget
              for {formatMonth(deletingBudget.month)}?
            </p>

            <div className="budget-modal-actions">

              <button
                type="button"
                className="budget-cancel-button"
                onClick={() => setDeletingBudget(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="budget-delete-confirm"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Delete budget'}
              </button>  

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
