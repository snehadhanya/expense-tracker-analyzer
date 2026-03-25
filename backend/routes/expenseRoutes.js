const express  = require("express");
const router   = express.Router();
const Expense  = require("../models/Expense");
const auth     = require("../middleware/auth");

// All routes protected
router.use(auth);

// GET all expenses for logged-in user
router.get("/", async (req, res) => {
  try {
    const data = await Expense.find({ userId: req.userId }).sort({ date: -1 });
    res.json(data);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST add expense
router.post("/", async (req, res) => {
  try {
    const expense = new Expense({ ...req.body, userId: req.userId });
    await expense.save();
    res.json(expense);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// PUT edit expense
router.put("/:id", async (req, res) => {
  try {
    const data = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body, { new: true }
    );
    res.json(data);
  } catch (err) { res.status(400).json({ message: err.message }); }
});

// DELETE expense
router.delete("/:id", async (req, res) => {
  try {
    await Expense.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /insights — AI spending insights
router.post("/insights", async (req, res) => {
  const expenses = await Expense.find({ userId: req.userId });
  if (!expenses.length) return res.json({ insights: ["No expenses yet. Start tracking!"] });

  const insights = [];
  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

  // Category breakdown
  const catTotals = {};
  expenses.forEach(e => {
    const c = e.category?.toLowerCase() || "other";
    catTotals[c] = (catTotals[c] || 0) + Number(e.amount);
  });

  Object.entries(catTotals).forEach(([cat, amt]) => {
    const pct = ((amt / total) * 100).toFixed(0);
    if (pct >= 30) insights.push(`You spent ${pct}% on ${cat} — consider reducing it.`);
    else insights.push(`${cat} accounts for ${pct}% of your spending.`);
  });

  // Weekend spending
  const weekendTotal = expenses
    .filter(e => { const d = new Date(e.date); return d.getDay() === 0 || d.getDay() === 6; })
    .reduce((s, e) => s + Number(e.amount), 0);
  const weekendPct = total > 0 ? ((weekendTotal / total) * 100).toFixed(0) : 0;
  if (weekendPct > 40) insights.push(`Weekend spending is high at ${weekendPct}% of total. Try to plan weekends better.`);

  res.json({ insights });
});

// POST /suggestions — AI suggestions (budget-aware)
router.post("/suggestions", async (req, res) => {
  const { budget } = req.body;
  const expenses = await Expense.find({ userId: req.userId });
  const suggestions = [];

  if (!expenses.length) return res.json({ suggestions: ["No expenses yet. Start tracking to get suggestions!"] });

  const catTotals = {};
  let total = 0;
  expenses.forEach(e => {
    const cat = e.category?.toLowerCase() || "other";
    catTotals[cat] = (catTotals[cat] || 0) + Number(e.amount);
    total += Number(e.amount);
  });

  if (budget > 0) {
    const pct = (total / budget) * 100;
    if (pct >= 100) suggestions.push(`� You've exceeded your budget of ₹${budget}!`);
    else if (pct >= 80) suggestions.push(`⚠️ You've used ${pct.toFixed(0)}% of your budget. Slow down.`);
    else if (pct >= 50) suggestions.push(`📊 Halfway through budget. Keep an eye on expenses.`);
    else suggestions.push(`✅ Great! Only ${pct.toFixed(0)}% of budget used.`);
  }

  const sorted = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
  const [topCat, topAmt] = sorted[0];
  if (topCat === "food" && topAmt > 1000) suggestions.push(`🍔 Food spending is high (₹${topAmt}). Try cooking at home.`);
  else if (topCat === "entertainment" && topAmt > 500) suggestions.push(`🎬 Entertainment (₹${topAmt}) is significant. Consider free alternatives.`);
  else if (topCat === "shopping" && topAmt > 1500) suggestions.push(`🛍️ Shopping (₹${topAmt}) is high. Avoid impulse purchases.`);
  else if (topCat === "transport" && topAmt > 800) suggestions.push(`🚗 Transport (₹${topAmt}) is high. Consider public transit.`);
  else suggestions.push(`📌 Highest category: "${topCat}" at ₹${topAmt}.`);

  if (expenses.length > 10) suggestions.push(`📝 ${expenses.length} transactions recorded. Review and cut unnecessary ones.`);

  res.json({ suggestions });
});

// GET /predict — monthly spending prediction
router.get("/predict", async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.userId });
    if (!expenses.length) return res.json({ prediction: 0, message: "Not enough data to predict." });

    const monthlyTotals = {};
    expenses.forEach(e => {
      const month = e.date?.slice(0, 7);
      if (month) monthlyTotals[month] = (monthlyTotals[month] || 0) + Number(e.amount);
    });

    const values = Object.values(monthlyTotals);
    const avg = values.reduce((s, v) => s + v, 0) / values.length;

    // Use ?month=YYYY-MM if provided, else most recent month in data
    const targetMonth = req.query.month ||
      Object.keys(monthlyTotals).sort().reverse()[0] ||
      new Date().toISOString().slice(0, 7);

    const [year, month] = targetMonth.split("-").map(Number);
    const daysInMonth  = new Date(year, month, 0).getDate();
    const currentSpent = monthlyTotals[targetMonth] || 0;

    // Count distinct days with expenses in that month
    const daysWithExpenses = [...new Set(
      expenses.filter(e => e.date?.startsWith(targetMonth)).map(e => e.date)
    )].length;

    const daysPassed = daysWithExpenses || 1;
    const projected  = Math.round((currentSpent / daysPassed) * daysInMonth);

    res.json({ prediction: Math.round(avg), projected, currentSpent, month: targetMonth });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /report — monthly report
router.get("/report", async (req, res) => {
  try {
    const expenses = await Expense.find({ userId: req.userId });
    if (!expenses.length) return res.json({ report: null });

    // Use ?month=YYYY-MM if provided, else most recent month in data
    const allMonths   = [...new Set(expenses.map(e => e.date?.slice(0, 7)).filter(Boolean))].sort();
    const targetMonth = req.query.month || allMonths[allMonths.length - 1] || new Date().toISOString().slice(0, 7);

    const monthly = expenses.filter(e => e.date?.startsWith(targetMonth));
    if (!monthly.length) return res.json({ report: null });

    const total = monthly.reduce((s, e) => s + Number(e.amount), 0);
    const catTotals = {};
    monthly.forEach(e => {
      const c = e.category?.toLowerCase() || "other";
      catTotals[c] = (catTotals[c] || 0) + Number(e.amount);
    });

    const sorted     = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);
    const highestCat = sorted[0]?.[0] || "—";
    const highestAmt = sorted[0]?.[1] || 0;

    const suggestions = [];
    if (highestCat === "food")          suggestions.push("Reduce food expenses by meal prepping.");
    else if (highestCat === "entertainment") suggestions.push("Cut back on entertainment spending.");
    else if (highestCat === "shopping") suggestions.push("Avoid impulse shopping this month.");
    else suggestions.push(`Focus on reducing ${highestCat} expenses.`);

    res.json({ report: { month: targetMonth, total, highestCat, highestAmt, count: monthly.length, suggestions, breakdown: catTotals } });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /notifications — smart alerts
router.get("/notifications", async (req, res) => {
  const expenses = await Expense.find({ userId: req.userId });
  const notifications = [];
  const today = new Date().toISOString().slice(0, 10);

  const todayTotal = expenses
    .filter(e => e.date === today)
    .reduce((s, e) => s + Number(e.amount), 0);

  if (todayTotal > 500) notifications.push({ type: "warning", msg: `⚠️ You spent ₹${todayTotal} today. That's quite a lot!` });

  // Check consecutive overspending days (simple: last 3 days each > 300)
  let streak = 0;
  for (let i = 1; i <= 3; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    const dayTotal = expenses.filter(e => e.date === ds).reduce((s, e) => s + Number(e.amount), 0);
    if (dayTotal > 300) streak++;
  }
  if (streak >= 3) notifications.push({ type: "danger", msg: "🚨 3 days of continuous high spending detected!" });
  if (!notifications.length) notifications.push({ type: "success", msg: "✅ Your spending looks healthy today." });

  res.json({ notifications });
});

module.exports = router;
