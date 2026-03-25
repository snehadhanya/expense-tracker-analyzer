import React from "react";

const navItems = [
  { id: "dashboard", icon: "⊞",  label: "Dashboard"  },
  { id: "expenses",  icon: "📋", label: "Expenses"   },
  { id: "analytics", icon: "📈", label: "Analytics"  },
  { id: "goals",     icon: "🎯", label: "Goals"      },
  { id: "report",    icon: "📅", label: "Report"     },
  { id: "ai",        icon: "🤖", label: "AI Advisor" },
];

function Sidebar({ activeTab, setActiveTab, darkMode, setDarkMode, user, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">💰</span>
        <span className="logo-text">SpendSmart</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map(item => (
          <button key={item.id}
            className={`nav-item ${activeTab === item.id ? "active" : ""}`}
            onClick={() => setActiveTab(item.id)}>
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user">
            <div className="user-avatar">{user.name?.[0]?.toUpperCase()}</div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-email">{user.email}</span>
            </div>
          </div>
        )}
        <button className="dark-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
        <button className="dark-toggle logout-btn" onClick={onLogout}>🚪 Logout</button>
      </div>
    </aside>
  );
}

export default Sidebar;
