
import {
  LayoutDashboard,
  ArrowLeftRight,
  WalletCards,
  Tags,
  ChartNoAxesCombined,
  Target,
  Settings,
  CircleHelp,
  Wallet
} from 'lucide-react'

import '../styles/sidebar.css' 

const nav = [
  { label: 'Dashboard', icon: LayoutDashboard },
  { label: 'Transactions', icon: ArrowLeftRight },
  { label: 'Budgets', icon: WalletCards },
  { label: 'Categories', icon: Tags },
  { label: 'Reports', icon: ChartNoAxesCombined },
  { label: 'Savings Goals', icon: Target }, 
]

export default function Sidebar({ activePage, onNavigate }) {
  return (
    <aside className="sidebar">

      {/* Logo */}
      <div className="brand">
        <div className="brand-mark">
          <Wallet size={21} />
        </div>
        <span>
          expense<span className="brand-light">track</span>
        </span>
      </div>

      <div className="workspace-label">WORKSPACE</div>

      {/* Main Navigation */}
      <nav className="side-nav">
        {nav.map(({ label, icon: Icon }) => (
          <button
            key={label}
            className={`nav-item ${activePage === label ? 'active' : ''}`}
            onClick={() => onNavigate(label)}
          >
            <Icon size={19} />
            <span>{label}</span>

            {label === 'Transactions'}
          </button>
        ))}
      </nav>

      {/* Settings and Help */}
      <div className="sidebar-bottom">

        <button
          className={`nav-item ${activePage === 'Settings' ? 'active' : ''}`}
          onClick={() => onNavigate('Settings')}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

    

      </div>

      {/* User Profile - Always at Bottom */}
      <div className="profile-mini">
        <div className="avatar">JP</div>

        <div>
          <strong>Jemi Patel</strong>
          <small>Personal account</small>
        </div>

        <span className="more">•••</span>
      </div>

    </aside>
  )
}
