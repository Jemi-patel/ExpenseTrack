
import {
  ShoppingBasket,
  Wallet,
  CarFront,
  Clapperboard,
  BriefcaseBusiness,
  Zap,
  Coffee,
  CircleDollarSign,
  Trash2,
  Pencil
} from 'lucide-react';

import '../styles/transactiontable.css';

const icons = {
  ShoppingBasket,
  Wallet,
  CarFront,
  Clapperboard,
  BriefcaseBusiness,
  Zap,
  Coffee
};

const money = n =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(n);

export default function TransactionTable({
  transactions,
  compact = false,
  onDelete,
  onEdit
}) {
  const rows = compact ? transactions.slice(0, 5) : transactions;
  const showActions = onDelete || onEdit;

  return (
    <div className="table-wrap">
      <table className="transaction-table">

        <thead>
          <tr>
            <th>TRANSACTION</th>
            <th>CATEGORY</th>
            <th>DATE</th>
            <th>AMOUNT</th>
            <th>STATUS</th>
            {showActions && <th>ACTIONS</th>}
          </tr>
        </thead>

        <tbody>
          {rows.map(t => {
            const Icon = icons[t.icon] || CircleDollarSign;

            return (
              <tr key={t.id}>

                <td>
                  <div className="transaction-name">
                    <div className={`transaction-icon ${t.type}`}>
                      <Icon size={17} />
                    </div>

                    <div>
                      <strong>{t.title}</strong>
                      <small>{t.method}</small>
                    </div>
                  </div>
                </td>

                <td>
                  <span className="category-pill">
                    {t.category}
                  </span>
                </td>

                <td className="date-cell">
                  {new Date(`${t.date}T00:00:00`).toLocaleDateString(
                    'en-IN',
                    {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    }
                  )}
                </td>

                <td className={`amount-cell ${t.type}`}>
                  {t.type === 'income' ? '+' : '−'}
                  {money(t.amount)}
                </td>

                <td>
                  <span className="status-pill">
                    <i /> Completed
                  </span>
                </td>

                {showActions && (
                  <td>
                    <div className="transaction-actions">

                      {onEdit && (
                        <button
                          type="button"
                          className="row-action edit-action"
                          title="Edit transaction"
                          aria-label={`Edit ${t.title}`}
                          onClick={() => onEdit(t)}
                        >
                          <Pencil size={16} />
                        </button>
                      )}

                      {onDelete && (
                        <button
                          type="button"
                          className="row-action delete-action"
                          title="Delete transaction"
                          aria-label={`Delete ${t.title}`}
                          onClick={() => onDelete(t.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      )}

                    </div>
                  </td>
                )}

              </tr>
            );
          })}

          {!rows.length && (
            <tr>
              <td
                colSpan={showActions ? 6 : 5}
                className="empty-state"
              >
                No transactions found.
              </td>
            </tr>
          )}

        </tbody>
      </table>
    </div>
  );
}
