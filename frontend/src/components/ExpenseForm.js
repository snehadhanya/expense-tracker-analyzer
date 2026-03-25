import React, { useState } from "react";

const defaultForm = { amount: "", category: "", date: "", description: "", tags: "", location: "" };
const categories  = ["Food","Transport","Shopping","Entertainment","Health","Education","Other"];

function ExpenseForm({ onAdd }) {
  const [form, setForm]       = useState(defaultForm);
  const [expanded, setExpanded] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    if (!form.amount || !form.category || !form.date) return;
    const tagsArray = form.tags ? form.tags.split(",").map(t => t.trim().replace(/^#/, "")).filter(Boolean) : [];
    onAdd({ ...form, tags: tagsArray });
    setForm(defaultForm);
  };

  return (
    <div className="card">
      <h2 className="card-title">➕ Add Expense</h2>
      <form onSubmit={handleSubmit} className="expense-form">
        <input name="amount"   type="number" placeholder="Amount (₹)"  value={form.amount}   onChange={handleChange} required />
        <select name="category" value={form.category} onChange={handleChange} required>
          <option value="">Select Category</option>
          {categories.map(c => <option key={c} value={c.toLowerCase()}>{c}</option>)}
        </select>
        <input name="date" type="date" value={form.date} onChange={handleChange} required />
        <input name="description" placeholder="Description (optional)" value={form.description} onChange={handleChange} />

        <button type="button" className="btn btn-outline" style={{ fontSize: "0.82rem" }}
          onClick={() => setExpanded(!expanded)}>
          {expanded ? "▲ Hide extra fields" : "▼ Add tags & location"}
        </button>

        {expanded && (
          <>
            <input name="tags"     placeholder="Tags (e.g. #food, #urgent)" value={form.tags}     onChange={handleChange} />
            <input name="location" placeholder="Location (optional)"         value={form.location} onChange={handleChange} />
          </>
        )}

        <button type="submit" className="btn btn-primary">Add Expense</button>
      </form>
    </div>
  );
}

export default ExpenseForm;
