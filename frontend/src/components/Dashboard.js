import React from "react";
import ExpenseForm from "./ExpenseForm";
import BudgetPanel from "./BudgetPanel";

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
      <div className="stat-card-icon" style={{ color }}>{icon}</div>
      <div className="stat-card-info">
        <span className="stat-card-label">{label}</span>
        <span className="stat-card-value" style={{ color }}>{value}</span>
      </div>
    </div>
  );
}

function Dashboard({ expenses, budget, setBudget, total, balance, onAdd }) {
  const avgExpense = expenses.length > 0 ? (total / expenses.length).toFixed(2) : "0.00";
  const topCategory = (() => {
    if (!expenses.length) return "—";
    const cats = {};
    expenses.forEach(e => { cats[e.category] = (cats[e.category] || 0) + Number(e.amount); });
    return Object.entries(cats).sort((a, b) => b[1] - a[1])[0][0];
  })();

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Your financial overview at a glance</p>
      </div>

      <div className="stat-cards-grid">
        <StatCard icon="💸" label="Total Spent"    value={`₹${total.toFixed(2)}`}      color="#e74c3c" />
        <StatCard icon="💼" label="Budget"         value={`₹${budget.toFixed(2)}`}     color="#3498db" />
        <StatCard icon="✅" label="Remaining"      value={`₹${balance.toFixed(2)}`}    color="#27ae60" />
        <StatCard icon="📊" label="Avg per Expense" value={`₹${avgExpense}`}           color="#f39c12" />
        <StatCard icon="🔢" label="Transactions"   value={expenses.length}             color="#8e44ad" />
        <StatCard icon="🏆" label="Top Category"   value={topCategory}                 color="#16a085" />
      </div>

      <div className="dashboard-grid">
        <ExpenseForm onAdd={onAdd} />
        <BudgetPanel budget={budget} setBudget={setBudget} total={total} balance={balance} />
      </div>
    </div>
  );
}

export default Dashboard;
