import React from "react";
import LimitsPanel from "../components/LimitsPanel";
import SavingGoal from "../components/SavingGoal";

function GoalsPage({ expenses, total, budget, selectedMonth }) {
  return (
    <div className="page-content-inner">
      <div className="page-header">
        <h1 className="page-title">Goals & Limits</h1>
        <p className="page-subtitle">Tracking expenses for {selectedMonth || "selected month"}</p>
      </div>
      <LimitsPanel expenses={expenses} selectedMonth={selectedMonth} />
      <SavingGoal total={total} budget={budget} />
    </div>
  );
}

export default GoalsPage;
