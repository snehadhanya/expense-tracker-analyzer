import React, { useEffect, useState, useMemo } from "react";
import API from "./api";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import ExpenseList from "./components/ExpenseList";
import Analytics from "./components/Analytics";
import AISuggestions from "./components/AISuggestions";
import Notifications from "./components/Notifications";
import AuthPage from "./pages/AuthPage";
import GoalsPage from "./pages/GoalsPage";
import ReportPage from "./pages/ReportPage";
import "./App.css";

// Helper: "YYYY-MM" from a date string
const toMonthKey = (dateStr) => dateStr?.slice(0, 7) || "";

function App() {
  const [user, setUser]         = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudget]     = useState(5000);
  const [suggestions, setSuggestions]       = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [darkMode, setDarkMode]   = useState(false);
  const [toast, setToast]         = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(""); // "YYYY-MM"

  const showToast = (msg, type = "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => { if (user) fetchExpenses(); }, [user]);

  const fetchExpenses = async () => {
    try {
      const res = await API.get("/");
      setExpenses(res.data);
    } catch (e) {
      if (e.response?.status === 401) handleLogout();
    }
  };

  // Derive available months from all expenses, sorted descending
  const availableMonths = useMemo(() => {
    const months = [...new Set(expenses.map(e => toMonthKey(e.date)).filter(Boolean))];
    return months.sort((a, b) => b.localeCompare(a));
  }, [expenses]);

  // Auto-select the most recent month when expenses load
  useEffect(() => {
    if (availableMonths.length && !selectedMonth) {
      setSelectedMonth(availableMonths[0]);
    }
  }, [availableMonths]);

  // Expenses filtered to the selected month
  const monthlyExpenses = useMemo(() => {
    if (!selectedMonth) return expenses;
    return expenses.filter(e => toMonthKey(e.date) === selectedMonth);
  }, [expenses, selectedMonth]);

  const addExpense = async (form) => {
    try {
      await API.post("/", form);
      // Auto-switch to the month of the newly added expense
      const newMonth = toMonthKey(form.date);
      if (newMonth) setSelectedMonth(newMonth);
      fetchExpenses();
      showToast("Expense added!", "success");
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to add expense");
    }
  };

  const deleteExpense = async (id) => {
    try { await API.delete(`/${id}`); fetchExpenses(); }
    catch (err) { showToast(err.response?.data?.message || "Failed to delete"); }
  };

  const editExpense = async (id, updated) => {
    try { await API.put(`/${id}`, updated); fetchExpenses(); }
    catch (err) { showToast(err.response?.data?.message || "Failed to update"); }
  };

  const getSuggestions = async () => {
    setLoadingSuggestions(true);
    try {
      const res = await API.post("/suggestions", { budget });
      setSuggestions(res.data.suggestions);
    } catch {}
    setLoadingSuggestions(false);
  };

  const exportCSV = () => {
    const header = "Amount,Category,Date,Description,Tags,Location";
    const rows = monthlyExpenses.map(e =>
      `${e.amount},${e.category},${e.date},"${e.description || ""}","${(e.tags || []).join("|")}","${e.location || ""}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `expenses-${selectedMonth}.csv`; a.click();
  };

  const handleLogin  = (u) => setUser(u);
  const handleLogout = () => {
    localStorage.removeItem("token"); localStorage.removeItem("user");
    setUser(null); setExpenses([]); setSelectedMonth("");
  };

  const total   = monthlyExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const balance = budget - total;

  if (!user) return <div className={darkMode ? "dark" : ""}><AuthPage onLogin={handleLogin} /></div>;

  const renderTab = () => {
    switch (activeTab) {
      case "dashboard": return <Dashboard expenses={monthlyExpenses} budget={budget} setBudget={setBudget} total={total} balance={balance} onAdd={addExpense} />;
      case "expenses":  return <ExpenseList expenses={expenses} onDelete={deleteExpense} onEdit={editExpense} onExport={exportCSV} selectedMonth={selectedMonth} />;
      case "analytics": return <Analytics expenses={monthlyExpenses} allExpenses={expenses} budget={budget} total={total} selectedMonth={selectedMonth} />;
      case "goals":     return <GoalsPage expenses={monthlyExpenses} total={total} budget={budget} selectedMonth={selectedMonth} />;
      case "report":    return <ReportPage selectedMonth={selectedMonth} />;
      case "ai":        return <AISuggestions onGetSuggestions={getSuggestions} suggestions={suggestions} loading={loadingSuggestions} />;
      default: return null;
    }
  };

  return (
    <div className={`app-shell ${darkMode ? "dark" : ""}`}>
      <Sidebar
        activeTab={activeTab} setActiveTab={setActiveTab}
        darkMode={darkMode}   setDarkMode={setDarkMode}
        user={user}           onLogout={handleLogout}
      />
      <main className="app-main">
        <div className="page-content">
          {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}

          {/* Global month picker */}
          <div className="month-picker-bar">
            <span className="month-picker-label">📅 Viewing:</span>
            <select
              className="month-picker-select"
              value={selectedMonth}
              onChange={e => setSelectedMonth(e.target.value)}
            >
              {availableMonths.length === 0 && <option value="">No data yet</option>}
              {availableMonths.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <span className="month-picker-count">{monthlyExpenses.length} expense{monthlyExpenses.length !== 1 ? "s" : ""}</span>
          </div>

          <Notifications selectedMonth={selectedMonth} />
          {renderTab()}
        </div>
      </main>
    </div>
  );
}

export default App;
