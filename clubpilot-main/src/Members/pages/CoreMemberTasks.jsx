import { useMemo, useState, useEffect } from "react";
import "../Members.css";

const formatDate = (dateString) => {
  if (!dateString) return "No deadline";
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

function CoreMemberTasks({ memberId, tasks, setTasks }) {
  const [activeTab, setActiveTab] = useState("All");
  const [selectedTask, setSelectedTask] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const username = sessionStorage.getItem('username');
    const role = sessionStorage.getItem('userRole');
    if (username) {
      setCurrentUser({
        name: username,
        role: role,
        club: "ACM",
        team: "Technical Team"
      });
    }
  }, []);

  // 🔥 FIX: Filter by username (assignee_name), not the integer ID
  const myTasks = useMemo(() => {
    const username = sessionStorage.getItem('username');
    if (!username) return [];
    return tasks.filter(
      (task) => String(task.assignee_name || '').toLowerCase() === String(username).toLowerCase()
    );
  }, [tasks]);

  const counts = {
    Pending: myTasks.filter((task) => task.status === "Pending").length,
    "In Progress": myTasks.filter((task) => task.status === "In Progress").length,
    Completed: myTasks.filter((task) => task.status === "Completed").length,
  };

  const attentionTasks = myTasks.filter((task) => task.status === "Pending");
  const filteredTasks = activeTab === "All" ? myTasks : myTasks.filter((task) => task.status === activeTab);

  // 🔥 FIX: Send full task data so the backend doesn't null fields
  const updateTaskStatus = async (task, newStatus) => {
    try {
      const currentUsername = sessionStorage.getItem('username');
      const currentRole = sessionStorage.getItem('userRole');

      // 🔥 FIX: Strip the ISO timezone format so MySQL accepts it
      const cleanDate = task.due_date ? task.due_date.split('T')[0] : null;

      const res = await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          priority: task.priority || 'Medium',
          status: newStatus,
          due_date: cleanDate, // 🔥 Use cleaned date
          // assigned_to is intentionally omitted so the backend keeps the current one
          requesting_user: currentUsername,
          requesting_role: currentRole
        })
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to update task");
        return;
      }

      setTasks((currentTasks) =>
        currentTasks.map((t) => t.id === task.id ? { ...t, status: newStatus } : t)
      );
    } catch (err) {
      console.error("Error updating task", err);
    }
  };

  const getActionText = (status) => {
    switch (status) {
      case "Pending": return "Accept Task";
      case "In Progress": return "Continue Task";
      case "Submitted":
      case "Submitted for Review": return "Mark Completed";
      case "Changes Requested": return "Continue Task";
      case "Completed": return "View Task";
      default: return "View Task";
    }
  };

  const handleAction = (task) => {
    if (task.status === "Pending") { updateTaskStatus(task, "In Progress"); return; }
    if (task.status === "Submitted" || task.status === "Submitted for Review") { updateTaskStatus(task, "Completed"); return; }
    setSelectedTask(task);
  };

  if (!currentUser) return <div className="core-tasks-page"><h1>Loading...</h1></div>;

  return (
    <div className="core-tasks-page">
      <section className="core-tasks-header">
        <div>
          <span className="core-page-label">PERSONAL WORKSPACE</span>
          <h1>My Tasks</h1>
          <p>Your assigned responsibilities, all in one place.</p>
          <div className="core-task-member-line">
            <div className="core-task-member-avatar">{currentUser.name.charAt(0).toUpperCase()}</div>
            <span>{currentUser.name}</span>
            <span className="core-task-dot">·</span>
            <span>{currentUser.club}</span>
          </div>
        </div>
      </section>

      <section className="core-task-overview">
        <div className="core-task-overview-card pending"><span>Pending</span><strong>{counts.Pending}</strong><small>Waiting to start</small></div>
        <div className="core-task-overview-card progress"><span>In Progress</span><strong>{counts["In Progress"]}</strong><small>Currently working</small></div>
        <div className="core-task-overview-card completed"><span>Completed</span><strong>{counts.Completed}</strong><small>Successfully finished</small></div>
      </section>

      {attentionTasks.length > 0 && (
        <section className="core-attention-section">
          <div className="core-task-section-heading">
            <div>
              <span className="core-page-label">NEEDS YOUR ATTENTION</span>
              <h2>Tasks that need action</h2>
            </div>
          </div>
          <div className="core-attention-card">
            {attentionTasks.slice(0, 1).map((task) => (
              <div className="core-attention-content" key={task.id}>
                <div className="core-attention-icon">!</div>
                <div className="core-attention-info">
                  <div className="core-task-top-line">
                    <span className={`core-priority ${(task.priority || "medium").toLowerCase()}`}>{task.priority || "Medium"} Priority</span>
                    <span className="core-task-status pending-status">{task.status}</span>
                  </div>
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>
                  <div className="core-attention-meta">
                    <span>Assigned by <strong>{task.assignedBy || "Admin"}</strong></span>
                    <span>Due <strong>{formatDate(task.due_date)}</strong></span>
                  </div>
                </div>
                <button className="core-task-action primary" onClick={() => handleAction(task)}>{getActionText(task.status)}<span>→</span></button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="core-all-tasks-section">
        <div className="core-task-section-heading">
          <div>
            <span className="core-page-label">YOUR WORK</span>
            <h2>All My Tasks</h2>
          </div>
          <span className="core-task-total">{myTasks.length} total</span>
        </div>

        <div className="core-task-tabs">
          {["All", "Pending", "In Progress", "Completed"].map((tab) => (
            <button key={tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>
              {tab}<span>{tab === "All" ? myTasks.length : counts[tab] || 0}</span>
            </button>
          ))}
        </div>

        <div className="core-member-task-list">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <div className="core-member-task-card" key={task.id}>
                <div className="core-member-task-main">
                  <div className="core-member-task-info">
                    <div className="core-task-top-line">
                      <span className={`core-task-status ${(task.status || 'pending').toLowerCase().replace(/ /g, "-")}`}>{task.status}</span>
                      <span className={`core-priority ${(task.priority || "medium").toLowerCase()}`}>{task.priority || "Medium"}</span>
                    </div>
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    <div className="core-member-task-meta">
                      <span><i className="fa-solid fa-calendar"></i> {formatDate(task.due_date)}</span>
                      <span><i className="fa-solid fa-user"></i> {task.assignedBy || "Admin"}</span>
                      <span><i className="fa-solid fa-users"></i> {currentUser.club}</span>
                    </div>
                  </div>
                  <button className="core-task-action" onClick={() => handleAction(task)}>{getActionText(task.status)}<span>→</span></button>
                </div>
              </div>
            ))
          ) : (
            <div className="core-task-empty"><div>✓</div><h3>No {activeTab.toLowerCase()} tasks</h3></div>
          )}
        </div>
      </section>

      {selectedTask && (
        <div className="core-task-modal-overlay" onClick={() => setSelectedTask(null)}>
          <div 
            className="core-task-modal" 
            style={{ background: '#1e293b', color: '#e2e8f0', border: '1px solid #334155' }} 
            onClick={(e) => e.stopPropagation()}
          >
            <button className="core-task-modal-close" onClick={() => setSelectedTask(null)}>×</button>
            <span className="core-page-label">TASK DETAILS</span>
            <h2 style={{ color: '#ffffff' }}>{selectedTask.title}</h2>
            <p className="core-modal-description" style={{ color: '#94a3b8' }}>{selectedTask.description}</p>
            <div className="core-modal-details">
              <div><span>Deadline</span><strong style={{ color: '#ffffff' }}>{formatDate(selectedTask.due_date)}</strong></div>
              <div><span>Priority</span><strong style={{ color: '#ffffff' }}>{selectedTask.priority || "Medium"}</strong></div>
              <div><span>Assigned by</span><strong style={{ color: '#ffffff' }}>{selectedTask.assignedBy || "Admin"}</strong></div>
              <div><span>Status</span><strong style={{ color: '#ffffff' }}>{selectedTask.status}</strong></div>
            </div>
            {selectedTask.status === "In Progress" && (
              <button className="core-submit-button" onClick={() => { updateTaskStatus(selectedTask, "Completed"); setSelectedTask(null); }}>Mark Completed →</button>
            )}
            {selectedTask.status === "Completed" && (
              <div 
                className="core-completed-message" 
                style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', border: '1px solid rgba(16, 185, 129, 0.3)' }}
              >
                ✓ This task has been completed.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CoreMemberTasks;