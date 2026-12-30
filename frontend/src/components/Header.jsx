
import { Search, Bell, Plus, LogOut } from 'lucide-react'
import '../styles/header.css'

export default function Header({ activePage, search, setSearch, onAdd, user, onLogout }) {
  return (
    <header className="topbar">

      <div className="breadcrumb">
        <span>Workspace</span>
        <b>/</b>
        <strong>{activePage}</strong>
      </div>

      <div className="topbar-actions">

        <label className="search-box">
          <Search size={17}/>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search transactions..."
          />
        </label>

        <button className="icon-button notification">
          <Bell size={19}/>
          <i/>
        </button>

        <div className="top-profile" title={user?.email || ''}>
          <div className="avatar">{(user?.name || 'U').split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()}</div>
          <span className="top-profile-name">{user?.name || 'Account'}</span>
        </div>

        <button className="icon-button" type="button" onClick={onLogout} title="Sign out" aria-label="Sign out">
          <LogOut size={17}/>
        </button>

        <button className="primary-button top-add" onClick={onAdd}>
          <Plus size={17}/>
          Add transaction
        </button>

      </div>
    </header>
  )
}
