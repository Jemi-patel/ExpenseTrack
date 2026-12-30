
import { useEffect, useMemo, useState } from 'react';

import {
  Plus,
  Target,
  Plane,
  Laptop,
  ShieldCheck,
  Wallet,
  GraduationCap,
  Car,
  MoreHorizontal,
  Pencil,
  Trash2,
  X,
  ArrowUpRight,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
  Trophy
} from 'lucide-react';

import api from '../services/api';
import '../styles/savingsgoals.css';

// ======================================
// HELPERS
// ======================================

const money = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(Number(value) || 0);

const emptyForm = () => ({
  name: '',
  target: '',
  saved: '0',
  date: '',
  color: '#6c63ff'
});

const formatDate = (date) => {
  if (!date) return 'No target date';

  const [year, month, day] = String(date)
    .slice(0, 10)
    .split('-')
    .map(Number);

  if (!year || !month || !day) return 'No target date';

  return new Date(year, month - 1, day).toLocaleDateString(
    'en-IN',
    {
      month: 'short',
      year: 'numeric'
    }
  );
};

// Select icon based on goal name
const getGoalIcon = (name = '') => {
  const value = name.toLowerCase();

  if (value.includes('emergency') || value.includes('medical')) {
    return ShieldCheck;
  }

  if (value.includes('laptop') || value.includes('computer')) {
    return Laptop;
  }

  if (value.includes('trip') || value.includes('travel') || value.includes('holiday')) {
    return Plane;
  }

  if (value.includes('education') || value.includes('course')) {
    return GraduationCap;
  }

  if (value.includes('car') || value.includes('vehicle')) {
    return Car;
  }

  return Target;
};


// ======================================
// MAIN COMPONENT
// ======================================

export default function SavingsGoals() {

  // DATA
  const [goals, setGoals] = useState([]);

  // LOADING
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingSavings, setAddingSavings] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // MODALS
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [contributingGoal, setContributingGoal] = useState(null);
  const [deletingGoal, setDeletingGoal] = useState(null);

  // ACTION MENU
  const [openMenuId, setOpenMenuId] = useState(null);

  // FORMS
  const [form, setForm] = useState(emptyForm());
  const [contributionAmount, setContributionAmount] = useState('');

  // MESSAGES
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [feedbackType, setFeedbackType] = useState('success');


  // ======================================
  // FETCH GOALS
  // ======================================

  const loadGoals = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/savings-goals');

      setGoals(response.data.data || []);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        'Unable to load savings goals.'
      );

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    loadGoals();
  }, []);


  // ======================================
  // AUTO HIDE FEEDBACK
  // ======================================

  useEffect(() => {
    if (!feedback) return undefined;

    const timer = setTimeout(() => {
      setFeedback('');
    }, 3000);

    return () => clearTimeout(timer);
  }, [feedback]);


  // ======================================
  // OVERALL SUMMARY
  // ======================================

  const summary = useMemo(() => {

    const totalSaved = goals.reduce(
      (sum, goal) =>
        sum + Number(goal.saved || 0),
      0
    );

    const totalTarget = goals.reduce(
      (sum, goal) =>
        sum + Number(goal.target || 0),
      0
    );

    const remaining = Math.max(
      0,
      totalTarget - totalSaved
    );

    const progress = totalTarget > 0
      ? Math.min(100, (totalSaved / totalTarget) * 100)
      : 0;

    const completedGoals = goals.filter(
      goal => Number(goal.saved) >= Number(goal.target)
    ).length;

    return {
      totalSaved,
      totalTarget,
      remaining,
      progress,
      completedGoals
    };

  }, [goals]);


  // ======================================
  // FORM HANDLER
  // ======================================

  const updateForm = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));
  };


  // ======================================
  // OPEN CREATE MODAL
  // ======================================

  const openCreateModal = () => {

    setEditingGoal(null);
    setForm(emptyForm());
    setError('');
    setShowGoalModal(true);
    setOpenMenuId(null);
  };


  // ======================================
  // OPEN EDIT MODAL
  // ======================================

  const openEditModal = (goal) => {

    setEditingGoal(goal);

    setForm({
      name: goal.name,
      target: String(goal.target),
      saved: String(goal.saved || 0),
      date: goal.date ? String(goal.date).slice(0, 10) : '',
      color: goal.color || '#6c63ff'
    });

    setError('');
    setShowGoalModal(true);
    setOpenMenuId(null);
  };


  // ======================================
  // CLOSE GOAL MODAL
  // ======================================

  const closeGoalModal = () => {
    if (saving) return;

    setShowGoalModal(false);
    setEditingGoal(null);
    setForm(emptyForm());
    setError('');
  };


  // ======================================
  // CREATE / UPDATE GOAL
  // ======================================

  const saveGoal = async (event) => {
    event.preventDefault();

    setError('');

    const name = form.name.trim();
    const target = Number(form.target);
    const saved = Number(form.saved || 0);

    if (!name) {
      setError('Please enter a goal name.');
      return;
    }

    if (name.length > 100) {
      setError('Goal name must be under 100 characters.');
      return;
    }

    if (!Number.isFinite(target) || target <= 0) {
      setError('Enter a valid target amount.');
      return;
    }

    if (!Number.isFinite(saved) || saved < 0) {
      setError('Initial saved amount cannot be negative.');
      return;
    }

    if (form.date && !/^\d{4}-\d{2}-\d{2}$/.test(form.date)) {
      setError('Please select a valid target date.');
      return;
    }

    const payload = {
      name,
      target,
      date: form.date || null,
      color: form.color
    };

    if (!editingGoal) {
      payload.saved = saved;
    }

    try {
      setSaving(true);

      let response;

      if (editingGoal) {

        response = await api.put(
          `/savings-goals/${editingGoal.id}`,
          payload
        );

        setGoals(previous =>
          previous.map(goal =>
            goal.id === editingGoal.id
              ? response.data.data
              : goal
          )
        );

        setFeedback('Savings goal updated successfully');

      } else {

        response = await api.post(
          '/savings-goals',
          payload
        );

        setGoals(previous => [
          response.data.data,
          ...previous
        ]);

        setFeedback('Savings goal created successfully');
      }

      setFeedbackType('success');
      setShowGoalModal(false);
      setEditingGoal(null);
      setForm(emptyForm());

    } catch (err) {

      setError(
        err.response?.data?.message ||
        'Unable to save savings goal.'
      );

    } finally {
      setSaving(false);
    }
  };


  // ======================================
  // OPEN ADD SAVINGS MODAL
  // ======================================

  const openContributionModal = (goal) => {

    setContributingGoal(goal);
    setContributionAmount('');
    setError('');
    setOpenMenuId(null);
  };


  // ======================================
  // ADD SAVINGS CONTRIBUTION
  // ======================================

  const addContribution = async (event) => {
    event.preventDefault();

    if (!contributingGoal) return;

    const amount = Number(contributionAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter a valid savings amount greater than zero.');
      return;
    }

    try {
      setAddingSavings(true);
      setError('');

      const response = await api.post(
        `/savings-goals/${contributingGoal.id}/contributions`,
        { amount }
      );

      setGoals(previous =>
        previous.map(goal =>
          goal.id === contributingGoal.id
            ? response.data.data
            : goal
        )
      );

      setContributingGoal(null);
      setContributionAmount('');

      setFeedback(
        `${money(amount)} added to ${contributingGoal.name}`
      );

      setFeedbackType('success');

    } catch (err) {

      setError(
        err.response?.data?.message ||
        'Unable to add savings.'
      );

    } finally {
      setAddingSavings(false);
    }
  };


  // ======================================
  // OPEN DELETE MODAL
  // ======================================

  const openDeleteModal = (goal) => {
    setDeletingGoal(goal);
    setOpenMenuId(null);
    setError('');
  };


  // ======================================
  // CONFIRM DELETE
  // ======================================

  const confirmDelete = async () => {
    if (!deletingGoal) return;

    try {
      setDeleting(true);

      await api.delete(
        `/savings-goals/${deletingGoal.id}`
      );

      setGoals(previous =>
        previous.filter(
          goal => goal.id !== deletingGoal.id
        )
      );

      setDeletingGoal(null);
      setFeedback('Savings goal deleted successfully');
      setFeedbackType('success');

    } catch (err) {

      setFeedback(
        err.response?.data?.message ||
        'Unable to delete savings goal.'
      );

      setFeedbackType('error');

    } finally {
      setDeleting(false);
    }
  };


  // ======================================
  // LOADING STATE
  // ======================================

  if (loading) {
    return (
      <div className="content-page savings-page">

        <div className="panel savings-state">
          <LoaderCircle size={25} className="savings-loader" />
          <p>Loading your savings goals...</p>
        </div>

      </div>
    );
  }


  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="content-page savings-page">

      {/* PAGE HEADER */}

      <div className="page-title-row">

        <div>
          <div className="eyebrow">
            SAVE FOR WHAT MATTERS
          </div>

          <h1>Savings goals</h1>
        </div>

        <button
          type="button"
          className="primary-button"
          onClick={openCreateModal}
        >
          <Plus size={17} />
          Create a goal
        </button>

      </div>


      {/* FEEDBACK */}

      {feedback && (
        <div className={`savings-feedback ${feedbackType}`}>
          {feedbackType === 'success'
            ? <CheckCircle2 size={17} />
            : <AlertCircle size={17} />
          }

          {feedback}
        </div>
      )}


      {/* PAGE ERROR */}

      {error && !showGoalModal && !contributingGoal && (
        <div className="panel savings-error">
          <AlertCircle size={18} />
          {error}

          <button
            type="button"
            onClick={loadGoals}
          >
            Retry
          </button>
        </div>
      )}


      {!error && (
        <>

          {/* ======================================
              OVERALL SAVINGS SUMMARY
          ====================================== */}

          <div className="savings-highlight">

            <div className="savings-highlight-icon">
              <Target size={25} />
            </div>

            <div className="savings-highlight-content">

              <span>TOTAL SAVED TOWARDS GOALS</span>

              <h2>
                {money(summary.totalSaved)}

                <small>
                  {' '}of {money(summary.totalTarget)}
                </small>
              </h2>

              <p>
                {summary.completedGoals > 0
                  ? `You've achieved ${summary.completedGoals} goal${summary.completedGoals > 1 ? 's' : ''}. Keep going!`
                  : ""
                }
              </p>

              <div className="savings-overall-track">
                <i
                  style={{
                    width: `${summary.progress}%`
                  }}
                />
              </div>

              <small className="savings-overall-percentage">
                {Math.round(summary.progress)}% of your total target achieved
              </small>

            </div>

          </div>


          {/* SUMMARY STATS */}

          <div className="savings-summary-grid">

            <div className="panel savings-summary-card">
              <span>Total goals</span>
              <strong>{goals.length}</strong>
            </div>

            <div className="panel savings-summary-card">
              <span>Completed goals</span>
              <strong>{summary.completedGoals}</strong>
            </div>

            <div className="panel savings-summary-card">
              <span>Remaining to save</span>
              <strong>{money(summary.remaining)}</strong>
            </div>

          </div>


          {/* ======================================
              GOAL SECTION
          ====================================== */}

          <div className="savings-section-heading">

            <div>
              <h3>Your savings goals</h3>
              <p>
                {goals.length} active goals
              </p>
            </div>

          </div>


          {/* ======================================
              GOAL CARDS
          ====================================== */}

          {goals.length > 0 ? (

            <div className="goal-grid">

              {goals.map(goal => {

                const Icon = getGoalIcon(goal.name);

                const saved = Number(goal.saved) || 0;
                const target = Number(goal.target) || 0;

                const progress = target > 0
                  ? Math.min(100, (saved / target) * 100)
                  : 0;

                const remaining = Math.max(
                  0,
                  target - saved
                );

                const completed = saved >= target;

                const color = goal.color || '#6c63ff';

                return (

                  <div
                    className="panel goal-card"
                    key={goal.id}
                  >

                    {/* CARD TOP */}

                    <div className="goal-top">

                      <div
                        className="goal-icon"
                        style={{
                          backgroundColor: `${color}18`,
                          color
                        }}
                      >
                        <Icon size={22} />
                      </div>

                      <div className="goal-card-actions">

                        <span className="goal-date">
                          {goal.date
                            ? `Target: ${formatDate(goal.date)}`
                            : 'No target date'
                          }
                        </span>

                        <button
                          type="button"
                          className="goal-menu-button"
                          title="Goal options"
                          onClick={() =>
                            setOpenMenuId(
                              openMenuId === goal.id
                                ? null
                                : goal.id
                            )
                          }
                        >
                          <MoreHorizontal size={20} />
                        </button>


                        {/* ACTION MENU */}

                        {openMenuId === goal.id && (
                          <div className="goal-action-menu">

                            <button
                              type="button"
                              onClick={() => openEditModal(goal)}
                            >
                              <Pencil size={15} />
                              Edit goal
                            </button>

                            <button
                              type="button"
                              onClick={() => openDeleteModal(goal)}
                              className="goal-delete-menu-item"
                            >
                              <Trash2 size={15} />
                              Delete goal
                            </button>

                          </div>
                        )}

                      </div>

                    </div>


                    {/* GOAL NAME */}

                    <h3>{goal.name}</h3>


                    {/* AMOUNTS */}

                    <div className="goal-amounts">

                      <strong>{money(saved)}</strong>

                      <span>
                        of {money(target)}
                      </span>

                    </div>


                    {/* PROGRESS */}

                    <div className="progress-track">
                      <i
                        style={{
                          width: `${progress}%`,
                          background: color
                        }}
                      />
                    </div>


                    {/* FOOT */}

                    <div className="budget-foot">

                      <span>
                        {completed
                          ? '100% completed'
                          : `${Math.round(progress)}% completed`
                        }
                      </span>

                      <strong
                        className={
                          completed
                            ? 'goal-completed-text'
                            : ''
                        }
                      >
                        {completed
                          ? 'Goal achieved!'
                          : `${money(remaining)} to go`
                        }
                      </strong>

                    </div>


                    {/* STATUS */}

                    {completed && (
                      <div className="goal-success-message">
                        <Trophy size={14} />
                        Congratulations! Goal completed.
                      </div>
                    )}


                    {/* ADD SAVINGS BUTTON */}

                    <button
                      type="button"
                      className="panel-link"
                      onClick={() => openContributionModal(goal)}
                      disabled={completed}
                    >
                      {completed ? 'Goal achieved' : 'Add savings'}
                      <ArrowUpRight size={15} />
                    </button>

                  </div>

                );

              })}

            </div>

          ) : (

            /* EMPTY STATE */

            <div className="panel savings-empty">

              <Target size={42} />

              <h3>No savings goals found</h3>
              <button
                type="button"
                className="primary-button"
                onClick={openCreateModal}
              >
                <Plus size={16} />
                Create your first goal
              </button>

            </div>

          )}

        </>
      )}


      {/* ======================================
          CREATE / EDIT GOAL MODAL
      ====================================== */}

      {showGoalModal && (

        <div
          className="savings-modal-backdrop"
          onMouseDown={event => {
            if (
              event.target === event.currentTarget &&
              !saving
            ) {
              closeGoalModal();
            }
          }}
        >

          <form
            className="savings-form-modal"
            onSubmit={saveGoal}
          >

            <div className="savings-modal-header">

              <div>
                <span className="eyebrow">
                  SAVE FOR WHAT MATTERS
                </span>

                <h2>
                  {editingGoal
                    ? 'Edit savings goal'
                    : 'Create savings goal'
                  }
                </h2>
              </div>

              <button
                type="button"
                className="savings-modal-close"
                onClick={closeGoalModal}
                disabled={saving}
              >
                <X size={19} />
              </button>

            </div>


            {/* GOAL NAME */}

            <label className="savings-form-label">
              Goal name

              <input
                type="text"
                required
                maxLength={100}
                placeholder="e.g. Emergency fund"
                value={form.name}
                onChange={event =>
                  updateForm('name', event.target.value)
                }
              />
            </label>


            {/* TARGET AMOUNT */}

            <label className="savings-form-label">
              Target amount (₹)

              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                placeholder="Enter target amount"
                value={form.target}
                onChange={event =>
                  updateForm('target', event.target.value)
                }
              />
            </label>


            {/* INITIAL SAVINGS - CREATE ONLY */}

            {!editingGoal && (
              <label className="savings-form-label">
                Already saved (₹)

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={form.saved}
                  onChange={event =>
                    updateForm('saved', event.target.value)
                  }
                />

                <small>
                  You can also add savings after creating the goal.
                </small>
              </label>
            )}


            {/* TARGET DATE */}

            <label className="savings-form-label">
              Target date

              <input
                type="date"
                value={form.date}
                onChange={event =>
                  updateForm('date', event.target.value)
                }
              />
            </label>


            {/* COLOR */}

            <label className="savings-form-label">
              Goal color

              <div className="savings-color-input-wrap">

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


            {/* ERROR */}

            {error && (
              <div className="savings-form-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}


            {/* ACTION BUTTONS */}

            <div className="savings-modal-actions">

              <button
                type="button"
                className="savings-cancel-button"
                onClick={closeGoalModal}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingGoal
                    ? 'Update goal'
                    : 'Create goal'
                }
              </button>

            </div>

          </form>

        </div>

      )}


      {/* ======================================
          ADD SAVINGS MODAL
      ====================================== */}

      {contributingGoal && (

        <div
          className="savings-modal-backdrop"
          onMouseDown={event => {
            if (
              event.target === event.currentTarget &&
              !addingSavings
            ) {
              setContributingGoal(null);
              setError('');
            }
          }}
        >

          <form
            className="savings-form-modal"
            onSubmit={addContribution}
          >

            <div className="savings-modal-header">

              <div>
                <span className="eyebrow">
                  KEEP MOVING FORWARD
                </span>

                <h2>Add savings</h2>
              </div>

              <button
                type="button"
                className="savings-modal-close"
                onClick={() => {
                  setContributingGoal(null);
                  setError('');
                }}
                disabled={addingSavings}
              >
                <X size={19} />
              </button>

            </div>


            {/* GOAL DETAILS */}

            <div className="contribution-goal-info">

              <span>Selected goal</span>

              <strong>{contributingGoal.name}</strong>

              <div>
                {money(contributingGoal.saved)} saved of{' '}
                {money(contributingGoal.target)}
              </div>

            </div>


            {/* AMOUNT */}

            <label className="savings-form-label">
              Savings amount (₹)

              <input
                type="number"
                required
                min="0.01"
                step="0.01"
                placeholder="Enter amount to save"
                value={contributionAmount}
                onChange={event =>
                  setContributionAmount(event.target.value)
                }
              />
            </label>


            {error && (
              <div className="savings-form-error">
                <AlertCircle size={16} />
                {error}
              </div>
            )}


            <div className="savings-modal-actions">

              <button
                type="button"
                className="savings-cancel-button"
                onClick={() => {
                  setContributingGoal(null);
                  setError('');
                }}
                disabled={addingSavings}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={addingSavings}
              >
                {addingSavings
                  ? 'Adding...'
                  : 'Add savings'
                }
              </button>

            </div>

          </form>

        </div>

      )}


      {/* ======================================
          DELETE CONFIRMATION MODAL
      ====================================== */}

      {deletingGoal && (

        <div
          className="savings-modal-backdrop"
          onMouseDown={event => {
            if (
              event.target === event.currentTarget &&
              !deleting
            ) {
              setDeletingGoal(null);
            }
          }}
        >

          <div className="savings-delete-modal">

            <div className="savings-delete-icon">
              <Trash2 size={24} />
            </div>

            <h2>Delete savings goal?</h2>

            <p>
              Are you sure you want to delete{' '}
              <strong>{deletingGoal.name}</strong>?
              This action cannot be undone.
            </p>

            <div className="savings-modal-actions">

              <button
                type="button"
                className="savings-cancel-button"
                onClick={() => setDeletingGoal(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="savings-delete-confirm"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting
                  ? 'Deleting...'
                  : 'Delete goal'
                }
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}
