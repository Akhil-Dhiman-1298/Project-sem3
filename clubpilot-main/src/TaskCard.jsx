import { useState } from "react";

function TaskCard({ task, onDelete, onEdit, onRequestComplete, role }) {
    const [menuOpen, setMenuOpen] = useState(false);

    const safePriority = task.priority || "Medium";
    const safeStatus = task.status || "Pending";
    const safeDeadline = task.due_date || "No Deadline";
    const safeAssignee = task.assigned_to ? `User ${task.assigned_to}` : "Unassigned";

    const isAdminOrLeader = role === 'admin' || role === 'leader';

    return (
        <div className="task-card">
            <div className="task-card-top">
                <span className={`priority-badge ${safePriority.toLowerCase()}`}>
                    {safePriority} Priority
                </span>

                <div className="task-card-actions">
                    <span className="deadline">
                        <i className="fa-regular fa-calendar"></i>
                        {safeDeadline}
                    </span>

                    {isAdminOrLeader && (
                        <>
                            <button className="task-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                                <i className="fa-solid fa-ellipsis-vertical"></i>
                            </button>

                            {menuOpen && (
                                <div className="task-dropdown">
                                    <button onClick={() => { onEdit(task); setMenuOpen(false); }}>
                                        <i className="fa-solid fa-pen"></i> Edit Task
                                    </button>
                                    <button className="delete-menu-item" onClick={() => { onDelete(task.id); setMenuOpen(false); }}>
                                        <i className="fa-solid fa-trash"></i> Delete Task
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            <div className="task-card-content">
                <h3>{task.title}</h3>
                <p>{task.description}</p>
            </div>

            <div className="task-card-bottom">
                <div className="assignee">
                    <img src={task.avatar || "https://i.pravatar.cc/100?img=12"} alt="avatar" />
                    <div>
                        <strong>{safeAssignee}</strong>
                        <span>Team Member</span>
                    </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {/* 🔥 Button click pe popup open hoga */}
                    {!isAdminOrLeader && safeStatus !== "Completed" && (
                        <button 
                            onClick={() => onRequestComplete(task)}
                            style={{
                                background: '#10b981', color: 'white', border: 'none', 
                                padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold'
                            }}
                        >
                            Mark Completed
                        </button>
                    )}
                    
                    <span className={`status-badge ${safeStatus.toLowerCase().replace(" ", "-")}`}>
                        {safeStatus}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default TaskCard;