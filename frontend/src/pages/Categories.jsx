
import { useEffect, useState } from 'react';
import {
  Plus,
  Utensils,
  CarFront,
  ShoppingBag,
  Receipt,
  Clapperboard,
  HeartPulse,
  Wallet,
  Tag,
  X,
  Pencil,
  Trash2,
  MoreVertical,
} from 'lucide-react';

import api from '../services/api';
import '../styles/categories.css';

const categoryIcons = {
  'Food & Dining': Utensils,
  Transport: CarFront,
  Shopping: ShoppingBag,
  'Bills & Utilities': Receipt,
  Entertainment: Clapperboard,
  Health: HeartPulse,
  Salary: Wallet,
};

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [deleteCategory, setDeleteCategory] = useState(null);

  const [form, setForm] = useState({
    name: '',
    type: 'expense',
  });

  const getHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('expensetrack_token')}`,
  });

  // FETCH CATEGORIES
  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/categories', {
        headers: getHeaders(),
      });

      setCategories(response.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load categories.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingCategory(null);
    setForm({
      name: '',
      type: 'expense',
    });
    setError('');
    setShowModal(true);
    setMenuOpenId(null);
  };

  // OPEN EDIT MODAL
  const openEditModal = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name,
      type: category.type,
    });
    setError('');
    setMenuOpenId(null);
    setShowModal(true);
  };

  // ADD OR UPDATE CATEGORY
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError('Please enter a category name.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      const payload = {
        name: form.name.trim(),
        type: form.type,
      };

      if (editingCategory) {
        await api.put(
          `/categories/${editingCategory.id}`,
          payload,
          { headers: getHeaders() }
        );
      } else {
        await api.post(
          '/categories',
          payload,
          { headers: getHeaders() }
        );
      }

      setShowModal(false);
      setEditingCategory(null);

      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to save category.'
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE CATEGORY
  const handleDelete = async () => {
    if (!deleteCategory) return;

    try {
      setDeleting(true);
      setError('');

      await api.delete(
        `/categories/${deleteCategory.id}`,
        { headers: getHeaders() }
      );

      setDeleteCategory(null);
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to delete category.'
      );
      setDeleteCategory(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="content-page">

      {/* PAGE HEADER */}
      <div className="page-title-row">
        <div>
          <div className="eyebrow">ORGANIZE YOUR MONEY</div>
          <h1>Categories</h1>
        </div>

        <button
          className="primary-button"
          onClick={openAddModal}
        >
          <Plus size={17} />
          Add category
        </button>
      </div>

      {loading && <p>Loading categories...</p>}

      {error && !showModal && !deleteCategory && (
        <p className="category-error">{error}</p>
      )}

      {!loading && !error && categories.length === 0 && (
        <p>No categories found. Add your first category.</p>
      )}

      {/* CATEGORY CARDS */}
      {!loading && (
        <div className="category-grid">
          {categories.map((category) => {
            const Icon = categoryIcons[category.name] || Tag;
            const color = category.color || '#6c63ff';

            return (
              <div
                className="panel category-card"
                key={category.id}
              >
                <div className="category-card-top">
                  <div
                    className="category-icon-box"
                    style={{
                      backgroundColor: `${color}18`,
                      color,
                    }}
                  >
                    <Icon size={21} />
                  </div>

                  <div className="category-menu-wrapper">
                    <button
                      type="button"
                      className="more-button"
                      aria-label={`More options for ${category.name}`}
                      onClick={() =>
                        setMenuOpenId(
                          menuOpenId === category.id
                            ? null
                            : category.id
                        )
                      }
                    >
                      <MoreVertical size={19} />
                    </button>

                    {menuOpenId === category.id && (
                      <div className="category-dropdown">
                        <button
                          type="button"
                          onClick={() => openEditModal(category)}
                        >
                          <Pencil size={15} />
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-option"
                          onClick={() => {
                            setDeleteCategory(category);
                            setMenuOpenId(null);
                            setError('');
                          }}
                        >
                          <Trash2 size={15} />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h3>{category.name}</h3>

                <strong>
                  {category.type === 'income'
                    ? 'Income'
                    : category.type === 'both'
                      ? 'Income & Expense'
                      : 'Expense'}
                </strong>

                <span>{category.type} category</span>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div
          className="category-modal-overlay"
          onClick={() => {
            if (!saving) setShowModal(false);
          }}
        >
          <div
            className="category-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <h2>
                  {editingCategory
                    ? 'Edit Category'
                    : 'Add Category'}
                </h2>

                <p>
                  {editingCategory
                    ? 'Update your category details.'
                    : 'Create a new income or expense category.'}
                </p>
              </div>

              <button
                type="button"
                className="category-close-button"
                onClick={() => setShowModal(false)}
                disabled={saving}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label className="category-form-label">
                Category Name

                <input
                  type="text"
                  placeholder="e.g. Travel"
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  required
                />
              </label>

              <label className="category-form-label">
                Category Type

                <select
                  value={form.type}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      type: event.target.value,
                    })
                  }
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                  <option value="both">Both</option>
                </select>
              </label>

              {error && (
                <p className="category-error">{error}</p>
              )}

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-button"
                  onClick={() => setShowModal(false)}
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
                    : editingCategory
                      ? 'Update Category'
                      : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteCategory && (
        <div
          className="category-modal-overlay"
          onClick={() => {
            if (!deleting) setDeleteCategory(null);
          }}
        >
          <div
            className="category-modal category-delete-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <h2>Delete Category?</h2>
                <p>
                  Are you sure you want to delete
                  {' '}<strong>{deleteCategory.name}</strong>?
                </p>
              </div>

              <button
                type="button"
                className="category-close-button"
                onClick={() => setDeleteCategory(null)}
                disabled={deleting}
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <p className="category-error">{error}</p>
            )}

            <div className="category-modal-actions">
              <button
                type="button"
                className="category-cancel-button"
                onClick={() => setDeleteCategory(null)}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="category-delete-confirm"
                onClick={handleDelete}
                disabled={deleting}
              >
                <Trash2 size={15} />
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
