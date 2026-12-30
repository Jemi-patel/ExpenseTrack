
import { useState } from 'react';
import {
  Plus,
  SlidersHorizontal,
  Download,
  X
} from 'lucide-react';

import TransactionTable from '../components/TransactionTable';
import '../styles/transactions.css';

export default function Transactions({
  transactions = [],
  onAdd,
  onDelete,
  onEdit,
  search = ''
}) {  
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    type: 'all',
    category: 'all',
    fromDate: '',
    toDate: ''
  });

  const categories = [
    ...new Set(
      transactions.map(t => t.category).filter(Boolean)
    )
  ].sort();

  // SEARCH AND FILTER
  const filtered = transactions.filter(transaction => {
    const searchText =
      `${transaction.title} ${transaction.category} ${transaction.method}`
        .toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());

    const matchesType =
      filters.type === 'all' || transaction.type === filters.type;

    const matchesCategory =
      filters.category === 'all' ||
      transaction.category === filters.category;

    const matchesFromDate =
      !filters.fromDate || transaction.date >= filters.fromDate;

    const matchesToDate =
      !filters.toDate || transaction.date <= filters.toDate;

    return (
      matchesSearch &&
      matchesType &&
      matchesCategory &&
      matchesFromDate &&
      matchesToDate
    );
  });

  const clearFilters = () => {
    setFilters({
      type: 'all',
      category: 'all',
      fromDate: '',
      toDate: ''
    });
  };

  const hasActiveFilters =
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.fromDate ||
    filters.toDate;

  // EXPORT CSV
  const handleExport = () => {
    if (!filtered.length) {
      alert('No transactions available to export.');
      return;
    }

    const headers = [
      'Title',
      'Category',
      'Date',
      'Amount',
      'Type',
      'Payment Method'
    ];

    const rows = filtered.map(t => [
      t.title,
      t.category,
      t.date,
      t.amount,
      t.type,
      t.method
    ]);

    const csv = [headers, ...rows]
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
    link.download = 'transactions.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="content-page">

      {/* PAGE HEADER */}
      <div className="page-title-row">
        <div>
          <div className="eyebrow">MONEY ACTIVITY</div>
          <h1>Transactions</h1>
        </div>

        <button className="primary-button" onClick={onAdd}>
          <Plus size={17} />
          Add transaction
        </button>
      </div>

      <div className="panel full-table-panel">

        {/* TOOLBAR */}
        <div className="table-toolbar">
          <div>
            <h3>All transactions</h3>
            <p>{filtered.length} transactions found</p>
          </div>

          <div className="toolbar-actions">

            <button
              className={`secondary-button ${hasActiveFilters ? 'active-filter' : ''}`}
              type="button"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal size={16} />
              Filter
            </button>

            <button
              className="secondary-button"
              type="button"
              onClick={handleExport}
            >
              <Download size={16} />
              Export
            </button>

          </div>
        </div>

        {/* FILTER PANEL */}
        {showFilters && (
          <div className="transaction-filter-panel">

            <div className="filter-panel-heading">
              <h4>Filter transactions</h4>

              <button
                type="button"
                className="filter-close"
                onClick={() => setShowFilters(false)}
              >
                <X size={17} />
              </button>
            </div>

            <div className="transaction-filter-grid">

              <label>
                Transaction type
                <select
                  value={filters.type}
                  onChange={e =>
                    setFilters({
                      ...filters,
                      type: e.target.value
                    })
                  }
                >
                  <option value="all">All types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
              </label>

              <label>
                Category
                <select
                  value={filters.category}
                  onChange={e =>
                    setFilters({
                      ...filters,
                      category: e.target.value
                    })
                  }
                >
                  <option value="all">All categories</option>

                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                From date
                <input
                  type="date"
                  value={filters.fromDate}
                  max={filters.toDate || undefined}
                  onChange={e =>
                    setFilters({
                      ...filters,
                      fromDate: e.target.value
                    })
                  }
                />
              </label>

              <label>
                To date
                <input
                  type="date"
                  value={filters.toDate}
                  min={filters.fromDate || undefined}
                  onChange={e =>
                    setFilters({
                      ...filters,
                      toDate: e.target.value
                    })
                  }
                />
              </label>

            </div>

            <div className="filter-panel-actions">
              <button
                type="button"
                className="clear-filter-button"
                onClick={clearFilters}
              >
                Clear filters
              </button>

              <button
                type="button"
                className="primary-button"
                onClick={() => setShowFilters(false)}
              >
                Apply filters
              </button>
            </div>

          </div>
        )}

        {/* TRANSACTION TABLE COMPONENT */}
        <TransactionTable
  transactions={filtered}
  onDelete={onDelete}
  onEdit={onEdit}
/>

      </div>
    </div>
  );
}
