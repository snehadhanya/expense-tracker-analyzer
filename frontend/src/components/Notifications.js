import React, { useEffect, useState } from "react";
import API from "../api";

function Notifications() {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    API.get("/notifications")
      .then(r => setNotes(r.data.notifications || []))
      .catch(() => {}); // silently ignore — non-critical
  }, []);

  if (!notes.length) return null;

  const colorMap = { warning: "#f39c12", danger: "#e74c3c", success: "#27ae60" };

  return (
    <div className="notifications-bar">
      {notes.map((n, i) => (
        <div key={i} className="notif-item" style={{ borderLeftColor: colorMap[n.type] || "#4f46e5" }}>
          {n.msg}
        </div>
      ))}
    </div>
  );
}

export default Notifications;
