import React, { useContext, useMemo, useState } from "react";
import { AdminContext } from "./AdminContext";
import "./AdminDashboard.css";

function AdminSubmissions() {
  const {
    tasks,
    ongoingEvents,
    refreshAll,
    loading,
  } = useContext(AdminContext);

  const [activeTab, setActiveTab] = useState("events"); // Default is now "events"
  const [searchTerm, setSearchTerm] = useState("");

  const formatDate = (dateString) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return isNaN(date.getTime()) 
      ? dateString 
      : date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  // --- Filtering ---
  const filteredEvents = useMemo(() => {
    const s = searchTerm.toLowerCase();
    return ongoingEvents.filter(e => 
      [e.title, e.venue].some(v => String(v || "").toLowerCase().includes(s))
    );
  }, [ongoingEvents, searchTerm]);

  const filteredTasks = useMemo(() => {
    const s = searchTerm.toLowerCase();
    return tasks.filter(t => 
      [t.title, t.assignee_name].some(v => String(v || "").toLowerCase().includes(s))
    );
  }, [tasks, searchTerm]);

  return (
    <div className="admin-submissions-page">
      <header style={{ marginBottom: 20, textAlign: "left" }}>
        <h1 style={{ margin: "0 0 6px", color: "#5b3df6", fontSize: 30, fontWeight: 800 }}>
          Management Hub
        </h1>
        <p style={{ margin: 0, color: "#748096", fontSize: 15 }}>
          Monitor ongoing events and track tasks assigned to members.
        </p>
      </header>

      <section className="admin-overview">
        <div className="admin-section-card">
          
          {/* TABS (Only Events and Tasks now) */}
          <div style={{ padding: "16px 20px", borderBottom: "1px solid #eeeaf6", display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button 
              onClick={() => { setActiveTab("events"); setSearchTerm(""); }}
              style={{ 
                padding: "9px 16px", borderRadius: "9px", cursor: "pointer", fontSize: "13px", fontWeight: "600",
                background: activeTab === "events" ? "#5b3df6" : "#f8f6fc", 
                color: activeTab === "events" ? "#fff" : "#6e6684", 
                border: `1px solid ${activeTab === "events" ? "#5b3df6" : "#f0edf7"}` 
              }}
            >
              Ongoing Events ({ongoingEvents.length})
            </button>
            <button 
              onClick={() => { setActiveTab("tasks"); setSearchTerm(""); }}
              style={{ 
                padding: "9px 16px", borderRadius: "9px", cursor: "pointer", fontSize: "13px", fontWeight: "600",
                background: activeTab === "tasks" ? "#5b3df6" : "#f8f6fc", 
                color: activeTab === "tasks" ? "#fff" : "#6e6684", 
                border: `1px solid ${activeTab === "tasks" ? "#5b3df6" : "#f0edf7"}` 
              }}
            >
              All Tasks ({tasks.length})
            </button>
          </div>

          {/* SEARCH BAR & REFRESH */}
          <div className="admin-event-controls" style={{ display: "flex", gap: "10px" }}>
            <input
              className="admin-search-input"
              type="text"
              placeholder={`Search ${activeTab}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1 }}
            />
            <button 
              onClick={() => refreshAll()} 
              style={{ padding: "0 16px", background: "#5b3df6", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "600" }}
            >
              Refresh
            </button>
          </div>

          {/* TABLES */}
          <div className="admin-table-wrapper">
            {loading ? (
              <div className="admin-empty-state"><p>Loading...</p></div>
            ) : (
              <>
                {/* 1. ONGOING EVENTS TAB */}
                {activeTab === "events" && (
                  filteredEvents.length === 0 ? <div className="admin-empty-state"><p>No ongoing events right now.</p></div> :
                  <table className="admin-table">
                    <thead><tr><th>Event</th><th>Date</th><th>Venue</th><th>Category</th><th>Participants</th></tr></thead>
                    <tbody>
                      {filteredEvents.map((ev) => (
                        <tr key={ev.id}>
                          <td><strong>{ev.title}</strong></td>
                          <td>{formatDate(ev.date)}</td>
                          <td>{ev.venue}</td>
                          <td>{ev.category}</td>
                          <td>{ev.participants} / {ev.capacity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {/* 2. TASKS TAB */}
                {activeTab === "tasks" && (
                  filteredTasks.length === 0 ? <div className="admin-empty-state"><p>No tasks found.</p></div> :
                  <table className="admin-table">
                    <thead><tr><th>Task</th><th>Assignee</th><th>Status</th><th>Priority</th><th>Due Date</th></tr></thead>
                    <tbody>
                      {filteredTasks.map((t) => (
                        <tr key={t.id}>
                          <td><strong>{t.title}</strong></td>
                          <td>{t.assigned_to || "Unassigned"}</td>
                          <td>
                            <span style={{ 
                              padding: "4px 10px", borderRadius: "6px", fontSize: "11px", fontWeight: "bold", 
                              background: t.status === 'Completed' ? '#dcfce7' : t.status === 'In Progress' ? '#e0e7ff' : '#fef3c7', 
                              color: t.status === 'Completed' ? '#166534' : t.status === 'In Progress' ? '#4338ca' : '#92400e' 
                            }}>
                              {t.status}
                            </span>
                          </td>
                          <td>{t.priority || "Medium"}</td>
                          <td>{formatDate(t.due_date)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminSubmissions;