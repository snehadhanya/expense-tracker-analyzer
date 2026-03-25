import React from "react";

function BudgetPanel({ budget, setBudget, total, balance }) {
  const percent = budget > 0 ? (total / budget) * 100 : 0;

  const getStatus = () => {
    if (percent >= 100) return { label: "Over Budget!", color: "#e74c3c", bg: "#fdecea" };
    if (percent >= 80)  return { label: "Near Limit",   color: "#e67e22", bg: "#fef3e2" };
    return               { label: "On Track",           color: "#27ae60", bg: "#eafaf1" };
  };

  const status = getStatus();

  return (
    <div className="card" style={{ borderLeft: `4px solid ${status.color}`, background: status.bg }}>
      <h2 className="card-title">📊 Budget Overview</h2>

      <div className="budget-input-row">
        <label>Monthly Budget (₹)</label>
        <input
          type="number"
          value={budget}
          onChange={(e) => setBudget(Number(e.target.value))}
          className="budget-input"
        />
      </div>

      <div className="progress-bar-bg">
        <div
          className="progress-bar-fill"
          style={{
            width: `${Math.min(percent, 100)}%`,
            background: status.color,
          }}
        />
      </div>
      <p className="progress-label">{percent.toFixed(1)}% used</p>

      <div className="stats-row">
        <div className="stat">
          <span className="stat-label">Total Spent</span>
          <span className="stat-value" style={{ color: "#e74c3c" }}>₹{total.toFixed(2)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Remaining</span>
          <span className="stat-value" style={{ color: status.color }}>₹{balance.toFixed(2)}</span>
        </div>
      </div>

      <div className="status-badge" style={{ background: status.color }}>
        {status.label}
      </div>
    </div>
  );
}

export default BudgetPanel;
