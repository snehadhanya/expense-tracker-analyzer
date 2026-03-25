import React, { useState } from "react";

const categoryEmoji = {
  food:"🍔", transport:"🚗", shopping:"🛍️",
  entertainment:"🎬", health:"💊", education:"📚", other:"📌"
};
const categories = ["food","transport","shopping","entertainment","health","education","other"];

function ExpenseList({ expenses, onDelete, onEdit, onExport }) {
  const [search, setSearch]     = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [filterTag, setFilterTag] = useState("");
  const [editId, setEditId]     = useState(null);
  const [editForm, setEditForm] = useState({});

  // Collect all unique tags
  const allTags = [...new Set(expenses.flatMap(e => e.tags || []))];

  const filtered = expenses.filter(e => {
    const matchCat  = filterCat === "all" || e.category === filterCat;
    const matchTag  = !filterTag || (e.tags || []).includes(filterTag);
    const matchText = !search
      || e.description?.toLowerCase().includes(search.toLowerCase())
      || e.category?.toLowerCase().includes(search.toLowerCase())
      || (e.location || "").toLowerCase().includes(search.toLowerCase());
    return matchCat && matchTag && matchText;
  });

  const startEdit = e => { setEditId(e._id); setEditForm({ ...e, tags: (e.tags || []).join(", ") }); };
  const saveEdit  = () => {
    const tagsArray = editForm.tags ? editForm.tags.split(",").map(t => t.trim().replace(/^#/, "")).filter(Boolean) : [];
    onEdit(editId, { ...editForm, tags: tagsArray });
    setEditId(null);
  };

  return (
    <div className="page-content-inner">
      <div className="page-header">
        <h1 className="page-title">Expenses</h1>
        <button className="btn btn-outline" onClick={onExport}>⬇ Export CSV</button>
      </div>

      <div className="filters-row">
        <input className="search-input" placeholder="🔍 Search..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="filter-select" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
        </select>
        {allTags.length > 0 && (
          <select className="filter-select" value={filterTag} onChange={e => setFilterTag(e.target.value)}>
            <option value="">All Tags</option>
            {allTags.map(t => <option key={t} value={t}>#{t}</option>)}
          </select>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="card empty-card"><p className="empty-msg">No expenses found.</p></div>
      ) : (
        <div className="expense-table-wrap card">
          <table className="expense-table">
            <thead>
              <tr>
                <th>Category</th><th>Description</th><th>Tags</th>
                <th>Location</th><th>Date</th><th>Amount</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(e => (
                editId === e._id ? (
                  <tr key={e._id} className="edit-row">
                    <td><select value={editForm.category} onChange={ev => setEditForm({...editForm, category: ev.target.value})}>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select></td>
                    <td><input value={editForm.description||""} onChange={ev => setEditForm({...editForm, description: ev.target.value})} /></td>
                    <td><input value={editForm.tags||""} placeholder="#tag1, #tag2" onChange={ev => setEditForm({...editForm, tags: ev.target.value})} /></td>
                    <td><input value={editForm.location||""} onChange={ev => setEditForm({...editForm, location: ev.target.value})} /></td>
                    <td><input type="date" value={editForm.date} onChange={ev => setEditForm({...editForm, date: ev.target.value})} /></td>
                    <td><input type="number" value={editForm.amount} onChange={ev => setEditForm({...editForm, amount: ev.target.value})} /></td>
                    <td className="action-btns">
                      <button className="btn btn-save" onClick={saveEdit}>✓</button>
                      <button className="btn btn-cancel" onClick={() => setEditId(null)}>✕</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={e._id}>
                    <td><span className="cat-badge">{categoryEmoji[e.category]||"📌"} {e.category}</span></td>
                    <td className="desc-cell">{e.description || <span className="muted">—</span>}</td>
                    <td>
                      <div className="tags-cell">
                        {(e.tags||[]).map(t => <span key={t} className="tag-chip">#{t}</span>)}
                      </div>
                    </td>
                    <td className="muted">{e.location || "—"}</td>
                    <td className="muted">{e.date}</td>
                    <td className="amount-cell">₹{Number(e.amount).toFixed(2)}</td>
                    <td className="action-btns">
                      <button className="btn btn-edit" onClick={() => startEdit(e)}>✏</button>
                      <button className="btn btn-delete" onClick={() => onDelete(e._id)}>🗑</button>
                    </td>
                  </tr>
                )
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default ExpenseList;
