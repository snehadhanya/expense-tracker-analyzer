import React from "react";
import MonthlyReport from "../components/MonthlyReport";

function ReportPage({ selectedMonth }) {
  return (
    <div className="page-content-inner">
      <div className="page-header">
        <h1 className="page-title">Monthly Report</h1>
        <p className="page-subtitle">Summary for {selectedMonth || "selected month"}</p>
      </div>
      <MonthlyReport selectedMonth={selectedMonth} />
    </div>
  );
}

export default ReportPage;
