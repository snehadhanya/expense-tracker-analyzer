import React, { useEffect, useState } from "react";
import API from "../api";

function Prediction({ selectedMonth }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const params = selectedMonth ? `?month=${selectedMonth}` : "";
    API.get(`/predict${params}`)
      .then(r => setData(r.data))
      .catch(() => {});
  }, [selectedMonth]);

  if (!data || data.prediction === 0) return null;

  return (
    <div className="card">
      <h2 className="card-title">🔮 Expense Prediction — {selectedMonth}</h2>
      <div className="prediction-grid">
        <div className="pred-item">
          <span className="pred-label">Avg Monthly Spend</span>
          <span className="pred-value" style={{ color: "#4f46e5" }}>₹{data.prediction}</span>
        </div>
        <div className="pred-item">
          <span className="pred-label">This Month So Far</span>
          <span className="pred-value" style={{ color: "#f39c12" }}>₹{data.currentSpent}</span>
        </div>
        <div className="pred-item">
          <span className="pred-label">Projected Month End</span>
          <span className="pred-value" style={{ color: data.projected > data.prediction ? "#e74c3c" : "#27ae60" }}>
            ₹{data.projected}
          </span>
        </div>
      </div>
      {data.projected > data.prediction && (
        <p className="pred-warning">⚠️ On track to spend more than usual this month.</p>
      )}
    </div>
  );
}

export default Prediction;
