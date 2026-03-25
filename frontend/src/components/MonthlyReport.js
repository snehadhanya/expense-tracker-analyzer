import React, { useState } from "react";
import API from "../api";

function MonthlyReport({ selectedMonth }) {
  const [report, setReport]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const fetchReport = async () => {
    setLoading(true); setError("");
    try {
      const params = selectedMonth ? `?month=${selectedMonth}` : "";
      const res = await API.get(`/report${params}`);
      setReport(res.data.report);
      if (!res.data.report) setError("No expenses found for this month.");
    } catch {
      setError("Failed to load report.");
    }
    setLoading(false);
  };

  return (
    <div className="card">
      <h2 className="card-title">📅 Monthly Report — {selectedMonth || "current month"}</h2>
      <button className="btn btn-primary" onClick={fetchReport} disabled={loading}>
        {loading ? "Generating..." : "Generate Report"}
      </button>

      {error && <p style={{ color: "#e74c3c", marginTop: 12, fontSize: "0.88rem" }}>{error}</p>}

      {report && (
        <div className="report-body">
          <div className="report-stats">
            <div className="report-stat"><span>Month</span><strong>{report.month}</strong></div>
            <div className="report-stat"><span>Total Spent</span><strong style={{ color: "#e74c3c" }}>₹{Number(report.total).toFixed(2)}</strong></div>
            <div className="report-stat"><span>Transactions</span><strong>{report.count}</strong></div>
            <div className="report-stat">
              <span>Highest Category</span>
              <strong style={{ color: "#f39c12", textTransform: "capitalize" }}>
                {report.highestCat} (₹{Number(report.highestAmt).toFixed(0)})
              </strong>
            </div>
          </div>

          <h3 className="report-section-title">Category Breakdown</h3>
          <div className="report-breakdown">
            {Object.entries(report.breakdown || {}).map(([cat, amt]) => (
              <div key={cat} className="report-breakdown-row">
                <span style={{ textTransform: "capitalize" }}>{cat}</span>
                <span>₹{Number(amt).toFixed(0)}</span>
              </div>
            ))}
          </div>

          <h3 className="report-section-title">Suggestions</h3>
          {(report.suggestions || []).map((s, i) => (
            <div key={i} className="suggestion-card" style={{ marginBottom: 8 }}>
              <span className="suggestion-index">{i + 1}</span>
              <p>{s}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MonthlyReport;
