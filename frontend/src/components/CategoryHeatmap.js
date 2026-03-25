import React from "react";

const categoryColors = {
  food: "#e74c3c", transport: "#3498db", shopping: "#f39c12",
  entertainment: "#9b59b6", health: "#27ae60", education: "#16a085", other: "#95a5a6"
};

function CategoryHeatmap({ expenses }) {
  if (!expenses.length) return (
    <div className="card"><h2 className="card-title">🌡 Category Heatmap</h2><p className="empty-msg">No data yet.</p></div>
  );

  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const catTotals = {};
  expenses.forEach(e => {
    const c = e.category?.toLowerCase() || "other";
    catTotals[c] = (catTotals[c] || 0) + Number(e.amount);
  });

  const getLevel = (pct) => {
    if (pct >= 30) return { label: "High",   icon: "🔥", color: "#e74c3c", bg: "#fdecea" };
    if (pct >= 15) return { label: "Medium", icon: "⚠️", color: "#f39c12", bg: "#fef3e2" };
    return              { label: "Low",    icon: "✅", color: "#27ae60", bg: "#eafaf1" };
  };

  return (
    <div className="card">
      <h2 className="card-title">🌡 Category Heatmap</h2>
      <div className="heatmap-grid">
        {Object.entries(catTotals).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => {
          const pct = (amt / total) * 100;
          const level = getLevel(pct);
          const color = categoryColors[cat] || "#95a5a6";
          return (
            <div key={cat} className="heatmap-cell" style={{ background: level.bg, borderColor: level.color }}>
              <div className="heatmap-top">
                <span className="heatmap-cat" style={{ color }}>{cat}</span>
                <span className="heatmap-icon">{level.icon}</span>
              </div>
              <div className="heatmap-amount">₹{amt.toFixed(0)}</div>
              <div className="heatmap-pct">{pct.toFixed(1)}%</div>
              <div className="heatmap-level" style={{ color: level.color }}>{level.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CategoryHeatmap;
