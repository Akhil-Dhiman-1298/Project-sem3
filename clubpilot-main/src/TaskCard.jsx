import { useState } from "react";

function TaskCard({ task, onDelete, onEdit, onComplete }) {
    const [menuOpen, setMenuOpen] = useState(false);

    const displayDate = task.deadline || "No deadline";
    const displayAssignee = String(task.assignee_name || "Unassigned");
    const isCompleted = task.status?.toLowerCase() === 'completed';
    
    const currentUser = sessionStorage.getItem("username");
    const currentRole = sessionStorage.getItem("userRole");
    
    // 🔥 THE FIX: Trim spaces and force lowercase
    const safeAssignee = displayAssignee.trim().toLowerCase();
    const safeUser = String(currentUser || '').trim().toLowerCase();
    
    const isMyTask = safeAssignee === safeUser;
    const canManage = currentRole === 'admin' || currentRole === 'leader';

    return (
        <div className="task-card">
            <div className="task-card-top">
                <span className={`priority-badge ${task.priority?.toLowerCase() || 'medium'}`}>
                    {task.priority || 'Medium'} Priority
                </span>

                <div className="task-card-actions">
                    <span className="deadline">
                        <i className="fa-regular fa-calendar"></i>
                        {displayDate}
                    </span>

                    {canManage && (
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
                <h3>{task.title || 'Untitled Task'}</h3>
                <p>{task.description || 'No description'}</p>
            </div>

            <div className="task-card-bottom">
                <div className="assignee">
                    <div style={{
                        width: '42px', height: '42px', borderRadius: '50%', 
                        background: '#f1f5f9', display: 'flex', alignItems: 'center', 
                        justifyContent: 'center', color: '#94a3b8', border: '2px solid #ddd6fe'
                    }}>
                        <i className="fa-solid fa-user" style={{ fontSize: '18px' }}></i>
                    </div>

                    <div>
                        <strong>{displayAssignee}</strong>
                        <span>Team Member</span>
                    </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {/* 🔥 THE FIX: Only show if not completed and (it's their task OR they are admin/leader) */}
                    {!isCompleted && (isMyTask || canManage) && onComplete && (
                        <button 
                            onClick={() => onComplete(task)}
                            style={{
                                padding: "6px 12px",
                                background: "#ecfdf3",
                                color: "#16a34a",
                                border: "1px solid #bbf7d0",
                                borderRadius: "20px",
                                fontWeight: "600",
                                fontSize: "12px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                whiteSpace: "nowrap"
                            }}
                        >
                            Mark Done
                        </button>
                    )}

                    <span className={`status-badge ${task.status?.toLowerCase().replace(/\s+/g, "-") || 'pending'}`}>
                        {task.status || 'Pending'}
                    </span>
                </div>
            </div>
        </div>
    );
}

export default TaskCard;