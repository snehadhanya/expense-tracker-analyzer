import React, { useEffect, useState } from "react";
import { SETTINGS_API } from "../api";

function SavingGoal({ total, budget }) {
  const [goal, setGoal]   = useState({ savingGoal: 0, savingMonths: 1 });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    SETTINGS_API.get("/")
      .then(r => setGoal({ savingGoal: r.data.savingGoal || 0, savingMonths: r.data.savingMonths || 1 }))
      .catch(() => {});
  }, []);

  const saveGoal = async () => {
    try {
      await SETTINGS_API.put("/", goal);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  const safeTotal  = Number(total)  || 0;
  const safeBudget = Number(budget) || 0;
  const monthlySavings = Math.max(safeBudget - safeTotal, 0);
  const pct = goal.savingGoal > 0 ? Math.min((monthlySavings / goal.savingGoal) * 100, 100) : 0;
  const remaining = Math.max(goal.savingGoal - monthlySavings, 0);
  const monthsNeeded = monthlySavings > 0 ? Math.ceil(goal.savingGoal / monthlySavings) : "∞";

  return (
    <div className="card">
      <h2 className="card-title">🎯 Saving Goal</h2>
      <div className="goal-inputs">
        <div className="goal-field">
          <label>Goal Amount (₹)</label>
          <input type="number" value={goal.savingGoal}
            onChange={e => setGoal({ ...goal, savingGoal: Number(e.target.value) })} />
        </div>
        <div className="goal-field">
          <label>Target Months</label>
          <input type="number" min="1" value={goal.savingMonths}
            onChange={e => setGoal({ ...goal, savingMonths: Number(e.target.value) })} />
        </div>
      </div>
      <div className="limit-bar-bg" style={{ margin: "14px 0 6px" }}>
        <div className="limit-bar-fill" style={{ width: `${pct}%`, background: "#4f46e5" }} />
      </div>
      <p className="limit-info">{pct.toFixed(1)}% of goal reached</p>
      <div className="goal-stats">
        <div className="goal-stat"><span>Saved this month</span><strong style={{ color: "#27ae60" }}>₹{monthlySavings.toFixed(0)}</strong></div>
        <div className="goal-stat"><span>Remaining</span><strong style={{ color: "#e74c3c" }}>₹{remaining.toFixed(0)}</strong></div>
        <div className="goal-stat"><span>Est. months needed</span><strong style={{ color: "#4f46e5" }}>{monthsNeeded}</strong></div>
      </div>
      <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={saveGoal}>
        {saved ? "✓ Saved" : "Save Goal"}
      </button>
    </div>
  );
}

export default SavingGoal;
