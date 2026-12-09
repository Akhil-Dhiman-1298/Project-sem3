import React, { useContext } from "react";
import { AdminContext } from "./AdminContext";
import "./AdminDashboard.css";

function AdminEvents() {
  const { events, loading, refreshAll } = useContext(AdminContext);

  // Sort events by date (newest first)
  const sorted = [...events].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="admin-events-page">
      <div className="admin-events-intro">
        <div>
          <h2 style={{ color: "#5b3df6", fontSize: 30, fontWeight: 800, margin: "0 0 6px" }}>
            All Events
          </h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: 15 }}>
            Every event currently in the database.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          <button 
            onClick={refreshAll} 
            style={{ padding: "10px 16px", background: "#5b3df6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}
          >
            Refresh
          </button>
          <div className="admin-events-total">
            <div className="admin-events-total-icon">
              <i className="fa-regular fa-calendar" />
            </div>
            <div>
              <strong>{loading ? "…" : events.length}</strong>
              <span>Total Events</span>
            </div>
          </div>
        </div>
      </div>

      <section className="admin-all-events-panel">
        <div className="admin-all-events-header">
          <div>
            <h2>Event List</h2>
            <p>Live data from the events table.</p>
          </div>
        </div>

        {loading ? (
          <div className="admin-events-empty" style={{ padding: "40px", textAlign: "center" }}>
            <p>Loading events from database...</p>
          </div>
        ) : sorted.length === 0 ? (
          <div className="admin-events-empty" style={{ padding: "40px", textAlign: "center" }}>
            <p>No events found in the database. Try creating one first.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Category</th>
                  <th>Participants</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((e) => (
                  <tr key={e.id}>
                    <td><strong>{e.title}</strong></td>
                    <td>{e.date}</td>
                    <td>{e.venue}</td>
                    <td>{e.category}</td>
                    <td>{e.participants || 0} / {e.capacity || 0}</td>
                    <td>
                      <span className={`admin-status-badge ${(e.status || "upcoming").toLowerCase()}`}>
                        {e.status || "upcoming"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminEvents;
