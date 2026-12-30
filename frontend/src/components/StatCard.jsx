
import {
  ArrowDownRight,
  ArrowUpRight,
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank
} from 'lucide-react'

import '../styles/statcard.css'

const icons = {
  balance: Wallet,
  income: TrendingUp,
  expense: TrendingDown,
  saved: PiggyBank
}

export default function StatCard({
  title,
  amount,
  change,
  direction = 'up',
  type
}) {
  const Icon = icons[type] || Wallet

  return (
    <div className="stat-card">

      <div className="stat-top">
        <span>{title}</span>

        <div className={`stat-icon ${type}`}>
          <Icon size={19}/>
        </div>
      </div>

      <div className="stat-amount">
        {amount}
      </div>

      <div className="stat-foot">

        <span className={`trend ${direction}`}>
          {direction === 'up' ? (
            <ArrowUpRight size={14}/>
          ) : (
            <ArrowDownRight size={14}/>
          )}

          {change}
        </span>

        <span>vs last month</span>

      </div>
    </div>
  )
}
