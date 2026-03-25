import React, { useEffect, useState } from "react";
import API from "../api";
import CategoryHeatmap from "./CategoryHeatmap";
import Prediction from "./Prediction";

const categoryColors = {
  food: "#e74c3c", transport: "#3498db", shopping: "#f39c12",
  entertainment: "#9b59b6", health: "#27ae60", education: "#16a085", other: "#95a5a6"
};

function Analytics({ expenses, allExpenses, budget, total, selectedMonth }) {
  const [insights, setInsights] = useState([]);

  useEffect(() => {
    if (!expenses.length) return;
    API.post("/insights")
      .then(r => setInsights(r.data.insights || []))
      .catch(() => {});
  }, [expenses.length]);

  const catTotals = {};
  expenses.forEach(e => {
    const c = e.category || "other";
    catTotals[c] = (catTotals[c] || 0) + Number(e.amount);
  });
  const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

  const monthlyTotals = {};
  (allExpenses || expenses).forEach(e => {
    const m = e.date?.slice(0, 7) || "unknown";
    monthlyTotals[m] = (monthlyTotals[m] || 0) + Number(e.amount);
  });
  const months = Object.entries(monthlyTotals).sort((a, b) => a[0].localeCompare(b[0])).slice(-6);
  const maxMonth = Math.max(...months.map(m => m[1]), 1);

  if (!expenses.length) return (
    <div className="page-content-inner">
      <div className="page-header"><h1 className="page-title">Analytics</h1></div>
      <div className="card empty-card"><p className="empty-msg">Add expenses to see analytics.</p></div>
    </div>
  );

  return (
    <div className="page-content-inner">
      <div className="page-header">
        <h1 className="page-title">Analytics</h1>
        <p className="page-subtitle">Spending breakdown for {selectedMonth || "selected month"}</p>
      </div>

      {insights.length > 0 && (
        <div className="card">
          <h2 className="card-title">🧠 AI Spending Insights</h2>
          <div className="insights-list">
            {insights.map((ins, i) => (
              <div key={i} className="insight-item">{ins}</div>
            ))}
          </div>
        </div>
      )}

      <Prediction selectedMonth={selectedMonth} />
      <CategoryHeatmap expenses={expenses} />

      <div className="card analytics-card">
        <h2 className="card-title">Spending by Category</h2>
        <div className="category-bars">
          {sorted.map(([cat, amt]) => {
            const pct = total > 0 ? (amt / total) * 100 : 0;
            const color = categoryColors[cat] || "#95a5a6";
            return (
              <div key={cat} className="cat-bar-row">
                <span className="cat-bar-label">{cat}</span>
                <div className="cat-bar-track">
                  <div className="cat-bar-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <span className="cat-bar-amount">₹{amt.toFixed(0)}</span>
                <span className="cat-bar-pct">{pct.toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      </div>

      {months.length > 0 && (
        <div className="card analytics-card">
          <h2 className="card-title">Monthly Trend</h2>
          <div className="monthly-chart">
            {months.map(([month, amt]) => (
              <div key={month} className="month-col">
                <span className="month-amount">₹{amt.toFixed(0)}</span>
                <div className="month-bar-track">
                  <div className="month-bar-fill" style={{ height: `${(amt / maxMonth) * 100}%` }} />
                </div>
                <span className="month-label">{month.slice(5)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card analytics-card">
        <h2 className="card-title">Budget vs Spent</h2>
        <div className="budget-vs-row">
          <div className="bv-item">
            <span className="bv-label">Budget</span>
            <div className="bv-bar-track">
              <div className="bv-bar-fill" style={{ width: "100%", background: "#3498db" }} />
            </div>
            <span className="bv-value">₹{budget}</span>
          </div>
          <div className="bv-item">
            <span className="bv-label">Spent</span>
            <div className="bv-bar-track">
              <div className="bv-bar-fill" style={{
                width: `${Math.min(budget > 0 ? (total / budget) * 100 : 0, 100)}%`,
                background: total > budget ? "#e74c3c" : total > budget * 0.8 ? "#f39c12" : "#27ae60"
              }} />
            </div>
            <span className="bv-value">₹{total.toFixed(0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Analytics;
