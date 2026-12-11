import React, { useContext } from "react";
import { AdminContext } from "./AdminContext";
import "./AdminDashboard.css";

function AdminOverview() {
  const { stats, events, loading } = useContext(AdminContext);

  const recentEvents = [...events]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="admin-overview redesigned-overview">
      <div className="admin-page-heading">
        <div>
          <h1>Hello Admin,</h1>
          <p>Here's what's happening with your club today.</p>
        </div>
      </div>

      <div className="admin-stats-grid overview-summary-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon icon-purple">
            <svg viewBox="0 0 24 24" width="23" height="23" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="10" cy="7" r="4" />
              <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <div>
            <p>Total Members</p>
            <h2>{loading ? "…" : stats.members}</h2>
            <span className="overview-stat-note">All club members</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon icon-orange">
            <svg viewBox="0 0 24 24" width="23" height="23" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>
          <div>
            <p>Pending Approvals</p>
            <h2>{loading ? "…" : stats.pending_attendance}</h2>
            <span className="overview-stat-note">Attendance awaiting review</span>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon icon-blue">
            <svg viewBox="0 0 24 24" width="23" height="23" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
              <path d="m9 15 2 2 4-4" />
            </svg>
          </div>
          <div>
            <p>Upcoming Events</p>
            <h2>{loading ? "…" : stats.upcoming_events}</h2>
            <span className="overview-stat-note">Scheduled in the future</span>
          </div>
        </div>
      </div>

      <section className="admin-section-card overview-activity">
        <div className="admin-section-heading">
          <div>
            <h2>Recent Events</h2>
            <p>Latest events from the database.</p>
          </div>
          <span className="overview-total">{events.length} total</span>
        </div>

        {recentEvents.length === 0 ? (
          <div className="admin-empty-state">
            <p>No events available yet.</p>
          </div>
        ) : (
          <div className="overview-activity-list">
            {recentEvents.map((e) => (
              <div className="overview-activity-row" key={e.id}>
                <div className="overview-activity-icon">
                  <i className="fa-regular fa-calendar" />
                </div>
                <div className="overview-activity-details">
                  <strong>{e.title}</strong>
                  <p>{e.category} · {e.venue}</p>
                  <span>{e.date} · {e.participants || 0}/{e.capacity || 0} registered</span>
                </div>
                <span className={`admin-status-badge ${(e.status || "upcoming").toLowerCase()}`}>
                  {e.status || "upcoming"}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminOverview;
