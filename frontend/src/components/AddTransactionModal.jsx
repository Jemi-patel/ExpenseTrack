
import { useEffect, useState } from 'react';
import { X, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import api from '../services/api';
import '../styles/addtransactionmodal.css';

export default function AddTransactionModal({
  onClose,
  onSave,
  initialData = null
}) {
  const isEditing = Boolean(initialData);

  const [type, setType] = useState(initialData?.type || 'expense');
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState('');

  const [form, setForm] = useState({
    title: initialData?.title || '',
    amount: initialData?.amount?.toString() || '',
    category: initialData?.category || '',
    date: initialData?.date
      ? String(initialData.date).slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    method: initialData?.method || 'UPI'
  });

  // FETCH CATEGORIES
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        setCategoryError('');

        const response = await api.get('/categories');
        setCategories(response.data.data || []);
      } catch (error) {
        setCategoryError(
          error.response?.data?.message || 'Unable to load categories.'
        );
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // FILTER CATEGORIES
  const filteredCategories = categories.filter(category =>
    category.type === type || category.type === 'both'
  );

  // UPDATE CATEGORY WHEN TYPE CHANGES
  useEffect(() => {
    if (loadingCategories) return;

    const selectedExists = filteredCategories.some(
      category => category.name === form.category
    );

    if (!selectedExists) {
      setForm(previous => ({
        ...previous,
        category: filteredCategories[0]?.name || ''
      }));
    }
  }, [type, categories, loadingCategories]);

  const update = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }));
  };

  const submit = event => {
    event.preventDefault();

    if (!form.title.trim()) return;

    if (!form.category) {
      setCategoryError('Please select a category.');
      return;
    }

    if (!form.date || Number(form.amount) <= 0) return;

    onSave({
      ...form,
      title: form.title.trim(),
      amount: Number(form.amount),
      type,
      icon: initialData?.icon || 'CircleDollarSign'
    });
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={event =>
        event.target === event.currentTarget && onClose()
      }
    >
      <form className="modal-card" onSubmit={submit}>

        <div className="modal-heading">
          <div>
            <span className="eyebrow">YOUR MONEY, ORGANIZED</span>
            <h2>{isEditing ? 'Edit transaction' : 'Add transaction'}</h2>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        {/* TRANSACTION TYPE */}
        <div className="type-switch">
          <button
            type="button"
            className={type === 'expense' ? 'selected expense-select' : ''}
            onClick={() => setType('expense')}
          >
            <ArrowUpRight size={16} />
            Expense
          </button>

          <button
            type="button"
            className={type === 'income' ? 'selected income-select' : ''}
            onClick={() => setType('income')}
          >
            <ArrowDownLeft size={16} />
            Income
          </button>
        </div>

        {/* AMOUNT */}
        <label className="form-label">
          Amount (₹)
          <input
            required
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0"
            value={form.amount}
            onChange={event => update('amount', event.target.value)}
          />
        </label>

        {/* DESCRIPTION */}
        <label className="form-label">
          Description
          <input
            required
            placeholder="e.g. Grocery shopping"
            value={form.title}
            onChange={event => update('title', event.target.value)}
          />
        </label>

        <div className="form-grid">

          {/* CATEGORY */}
          <label className="form-label">
            Category
            <select
              value={form.category}
              onChange={event => update('category', event.target.value)}
              disabled={loadingCategories || filteredCategories.length === 0}
              required
            >
              {loadingCategories ? (
                <option value="">Loading categories...</option>
              ) : filteredCategories.length === 0 ? (
                <option value="">No categories available</option>
              ) : (
                filteredCategories.map(category => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))
              )}
            </select>
          </label>

          {/* DATE */}
          <label className="form-label">
            Date
            <input
              required
              type="date"
              value={form.date}
              onChange={event => update('date', event.target.value)}
            />
          </label>

        </div>

        {/* PAYMENT METHOD */}
        <label className="form-label">
          Payment method
          <select
            value={form.method}
            onChange={event => update('method', event.target.value)}
          >
            {['UPI', 'Cash', 'Card', 'Bank'].map(method => (
              <option key={method} value={method}>
                {method}
              </option>
            ))}
          </select>
        </label>

        {categoryError && (
          <p className="category-error">{categoryError}</p>
        )}

        {/* ACTION BUTTONS */}
        <div className="modal-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            className="primary-button"
            type="submit"
            disabled={
              loadingCategories ||
              filteredCategories.length === 0
            }
          >
            {isEditing ? 'Update transaction' : 'Save transaction'}
          </button>
        </div>

      </form>
    </div>
  );
}
