import React, { useEffect, useState } from "react";
import { SETTINGS_API } from "../api";

function LimitsPanel({ expenses, selectedMonth }) {
  const [settings, setSettings] = useState({ dailyLimit: 0, weeklyLimit: 0 });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    SETTINGS_API.get("/")
      .then(r => setSettings({ dailyLimit: r.data.dailyLimit || 0, weeklyLimit: r.data.weeklyLimit || 0 }))
      .catch(() => {});
  }, []);

  const save = async () => {
    try {
      await SETTINGS_API.put("/", { dailyLimit: settings.dailyLimit, weeklyLimit: settings.weeklyLimit });
      setSaved(true); setTimeout(() => setSaved(false), 2000);
    } catch {}
  };

  const safeExpenses = expenses || [];

  // Use the most recent expense date in the selected month as "today" for limit tracking
  // Daily: sum expenses on the latest date in the selected month
  // Weekly: sum expenses in the last 7 days relative to that latest date
  const datesInMonth = safeExpenses.map(e => e.date).filter(Boolean).sort();
  const latestDate   = datesInMonth[datesInMonth.length - 1] || new Date().toISOString().slice(0, 10);

  const latestDateObj = new Date(latestDate);
  const weekStart = new Date(latestDateObj);
  weekStart.setDate(weekStart.getDate() - 6);
  const weekStartStr = weekStart.toISOString().slice(0, 10);

  const dailySpent  = safeExpenses.filter(e => e.date === latestDate).reduce((s, e) => s + Number(e.amount), 0);
  const weeklySpent = safeExpenses.filter(e => e.date >= weekStartStr && e.date <= latestDate).reduce((s, e) => s + Number(e.amount), 0);

  const dailyPct  = settings.dailyLimit  > 0 ? Math.min((dailySpent  / settings.dailyLimit)  * 100, 100) : 0;
  const weeklyPct = settings.weeklyLimit > 0 ? Math.min((weeklySpent / settings.weeklyLimit) * 100, 100) : 0;

  const barColor = pct => pct >= 100 ? "#e74c3c" : pct >= 80 ? "#f39c12" : "#27ae60";

  return (
    <div className="card">
      <h2 className="card-title">⏱ Daily / Weekly Limits</h2>
      <p className="card-subtitle">Based on expenses in {selectedMonth || "selected month"}</p>

      <div className="limits-grid">
        <div className="limit-item">
          <label>Daily Limit (₹) — {latestDate}</label>
          <input type="number" value={settings.dailyLimit}
            onChange={e => setSettings({ ...settings, dailyLimit: Number(e.target.value) })} />
          <div className="limit-bar-bg">
            <div className="limit-bar-fill" style={{ width: `${dailyPct}%`, background: barColor(dailyPct) }} />
          </div>
          <span className="limit-info" style={{ color: barColor(dailyPct) }}>
            ₹{dailySpent.toFixed(0)} / ₹{settings.dailyLimit || "—"}
            {dailyPct >= 100 && " 🚨 Exceeded!"}
          </span>
        </div>

        <div className="limit-item">
          <label>Weekly Limit (₹) — last 7 days</label>
          <input type="number" value={settings.weeklyLimit}
            onChange={e => setSettings({ ...settings, weeklyLimit: Number(e.target.value) })} />
          <div className="limit-bar-bg">
            <div className="limit-bar-fill" style={{ width: `${weeklyPct}%`, background: barColor(weeklyPct) }} />
          </div>
          <span className="limit-info" style={{ color: barColor(weeklyPct) }}>
            ₹{weeklySpent.toFixed(0)} / ₹{settings.weeklyLimit || "—"}
            {weeklyPct >= 100 && " 🚨 Exceeded!"}
          </span>
        </div>
      </div>

      <button className="btn btn-primary" style={{ marginTop: 12 }} onClick={save}>
        {saved ? "✓ Saved" : "Save Limits"}
      </button>
    </div>
  );
}

export default LimitsPanel;
