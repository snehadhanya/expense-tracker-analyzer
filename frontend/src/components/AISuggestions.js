import React from "react";

function AISuggestions({ onGetSuggestions, suggestions, loading }) {
  return (
    <div className="page-content-inner">
      <div className="page-header">
        <h1 className="page-title">AI Advisor</h1>
        <p className="page-subtitle">Smart suggestions based on your spending habits</p>
      </div>

      <div className="card ai-hero-card">
        <div className="ai-hero-icon">🤖</div>
        <h2>Get Personalized Insights</h2>
        <p>Our AI analyzes your spending patterns and gives you actionable advice.</p>
        <button className="btn btn-ai" onClick={onGetSuggestions} disabled={loading}>
          {loading ? <span className="loading-dots">Analyzing<span>...</span></span> : "✨ Analyze My Spending"}
        </button>
      </div>

      {suggestions.length > 0 && (
        <div className="suggestions-grid">
          {suggestions.map((s, i) => (
            <div key={i} className="suggestion-card">
              <span className="suggestion-index">{i + 1}</span>
              <p>{s}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default AISuggestions;
