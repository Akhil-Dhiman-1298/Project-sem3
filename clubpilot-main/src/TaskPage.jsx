// import { useState, useEffect } from "react";
// import TaskList from "./TaskList";
// import TaskForm from "./TaskForm";
// import "./TaskPage.css";
// import { useTheme } from './ThemeContext';

// function TaskPage({ role, tasks, setTasks, currentMemberId, onRefresh }) {
//   const { darkMode } = useTheme();
//   const [search, setSearch] = useState("");
//   const [filter, setFilter] = useState("All");
//   const [sortBy, setSortBy] = useState("Recently Created");
//   const [showForm, setShowForm] = useState(false);
//   const [editingTask, setEditingTask] = useState(null);
//   const [localTasks, setLocalTasks] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const [confirmState, setConfirmState] = useState({ isOpen: false, title: "", message: "", action: null });
//   const [formData, setFormData] = useState({ title: "", description: "", priority: "Medium", status: "Pending", deadline: "", assignee: "" });

//   const currentUsername = sessionStorage.getItem('username');

//   const fetchTasks = async () => {
//     setLoading(true);
//     try {
//       const res = await fetch('http://localhost:5000/api/tasks');
//       if (res.ok) {
//         const data = await res.json();
//         const formattedData = data.map(t => ({ ...t, deadline: t.due_date ? t.due_date.split('T')[0] : '', assignee_name: t.assigned_to || 'Unassigned' }));
//         setLocalTasks(formattedData);
//         if (setTasks) setTasks(formattedData); 
//       }
//     } catch (err) {
//       console.error("Fetch tasks error:", err);
//     } finally { setLoading(false); }
//   };

//   useEffect(() => { fetchTasks(); }, []);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       if (editingTask) {
//         await fetch(`http://localhost:5000/api/tasks/${editingTask.id}`, {
//           method: 'PATCH',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({
//             title: formData.title, description: formData.description, priority: formData.priority, status: formData.status, due_date: formData.deadline || null, assigned_to: formData.assignee || null, requesting_user: currentUsername, requesting_role: role
//           })
//         });
//       } else {
//         const res = await fetch('http://localhost:5000/api/tasks', {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({ title: formData.title, description: formData.description, assigned_to: formData.assignee || null, due_date: formData.deadline || null, status: formData.status || 'pending', priority: formData.priority })
//         });

//         const data = await res.json();
//         if (!res.ok) { alert(data.error || 'Failed to create task'); return; }

//         // NEW: Save creator's username explicitly
//         if (data.id && currentUsername) {
//           await fetch(`http://localhost:5000/api/tasks/${data.id}/creator`, {
//             method: 'PATCH',
//             headers: { 'Content-Type': 'application/json' },
//             body: JSON.stringify({ created_by: currentUsername })
//           });
//         }
//       }
//       await fetchTasks();
//       closeForm();
//     } catch (err) {
//       console.error(err);
//       alert('Server error. Task not saved.');
//     }
//   };

//   const deleteTask = (id) => {
//     setConfirmState({ isOpen: true, title: "Delete Task", message: "Are you sure you want to permanently delete this task?", action: async () => {
//       setConfirmState({ isOpen: false, title: "", message: "", action: null });
//       try { await fetch(`http://localhost:5000/api/tasks/${id}`, { method: 'DELETE' }); await fetchTasks(); } catch (err) { console.error(err); }
//     }});
//   };

//   const markAsCompleted = (task) => {
//     setConfirmState({ isOpen: true, title: "Complete Task", message: "Are you sure you want to mark this task as completed?", action: async () => {
//       setConfirmState({ isOpen: false, title: "", message: "", action: null });
//       try {
//         const res = await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
//           method: 'PATCH',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({ title: task.title, description: task.description, priority: task.priority, status: 'Completed', due_date: task.deadline || null, assigned_to: task.assigned_to, requesting_user: currentUsername, requesting_role: role })
//         });
//         if (!res.ok) { const errorData = await res.json(); alert(errorData.error || "Failed to update task"); return; }
//         await fetchTasks();
//       } catch (err) { console.error(err); }
//     }});
//   };

//   const editTask = (task) => {
//     setEditingTask(task);
//     setFormData({ title: task.title, description: task.description, priority: task.priority || "Medium", status: task.status, deadline: task.deadline || '', assignee: task.assigned_to || "" });
//     setShowForm(true);
//   };

//   const openCreateForm = () => {
//     setEditingTask(null);
//     setFormData({ title: "", description: "", priority: "Medium", status: "Pending", deadline: "", assignee: "" });
//     setShowForm(true);
//   };

//   const closeForm = () => { setShowForm(false); setEditingTask(null); };

//   const userFilteredTasks = localTasks.filter(task => {
//     if (role === 'user') return task.assigned_to === currentUsername;
//     return true; 
//   });

//   const filteredTasks = userFilteredTasks.filter((task) => {
//     const matchesSearch = (task.title || '').toLowerCase().includes(search.toLowerCase()) || (task.description || '').toLowerCase().includes(search.toLowerCase());
//     const matchesFilter = filter === "All" || task.status?.toLowerCase() === filter.toLowerCase();
//     return matchesSearch && matchesFilter;
//   });

//   const displayedTasks = [...filteredTasks].sort((a, b) => {
//     if (sortBy === "Recently Created") return b.id - a.id;
//     if (sortBy === "Priority") { const priorityOrder = { High: 3, Medium: 2, Low: 1 }; return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0); }
//     if (sortBy === "Deadline") return new Date(a.deadline || 0) - new Date(b.deadline || 0);
//     return 0;
//   });

//   const totalTasks = userFilteredTasks.length;
//   const inProgressTasks = userFilteredTasks.filter(t => t.status === "In Progress").length;
//   const completedTasks = userFilteredTasks.filter(t => t.status === "Completed").length;
//   const pendingTasks = userFilteredTasks.filter(t => t.status === "Pending").length;

//   return (
//     <div className="task-page">
//       <header className="topbar-task">
//         <div className="topbar-left">
//           <h1 style={{ textAlign: "left", letterSpacing: "0.5px" }} className={darkMode ? 'task-heading-dark' : 'task-heading'}>Task Management</h1>
//           <p>Your assigned responsibilities, all in one place.</p>
//         </div>
//         <div className="topbar-actions">
//           <div className="search-box-task">
//             <i className="fa-solid fa-magnifying-glass"></i>
//             <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." />
//           </div>
//           {(role === 'admin' || role === 'leader') && (
//             <button className="create-task-btn" onClick={openCreateForm}><i className="fa-solid fa-plus"></i> Create Task</button>
//           )}
//         </div>
//       </header>

//       <section className="page-content">
//         <div className="stats-grid">
//           <div className="stat-card"><div className="stat-icon orange"><i className="fa-solid fa-list-check"></i></div><div><strong>{totalTasks}</strong><span>My Tasks</span></div></div>
//           <div className="stat-card"><div className="stat-icon orange"><i className="fa-solid fa-spinner"></i></div><div><strong>{inProgressTasks}</strong><span>In Progress</span></div></div>
//           <div className="stat-card"><div className="stat-icon green"><i className="fa-regular fa-circle-check"></i></div><div><strong>{completedTasks}</strong><span>Completed</span></div></div>
//           <div className="stat-card"><div className="stat-icon red"><i className="fa-regular fa-clock"></i></div><div><strong>{pendingTasks}</strong><span>Pending Review</span></div></div>
//         </div>

//         <div className="task-page-header"><h2>My Tasks</h2><p>Manage and track your tasks.</p></div>

//         <div className="filter-bar">
//           <div className="filter-tabs">
//             {["All", "Pending", "In Progress", "Completed"].map((item) => (
//               <button key={item} className={filter === item ? "filter-btn active" : "filter-btn"} onClick={() => setFilter(item)}>{item === "All" ? "All Tasks" : item === "Pending" ? "To Do" : item}</button>
//             ))}
//           </div>
//           <div className="sort-section">
//             <span>Sort by:</span>
//             <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option>Recently Created</option><option>Priority</option><option>Deadline</option></select>
//           </div>
//         </div>

//         {loading ? <div style={{ textAlign: 'center', padding: '40px' }}>Loading tasks...</div> : <TaskList tasks={displayedTasks} onDelete={deleteTask} onEdit={editTask} onComplete={markAsCompleted} />}
//       </section>

//       {showForm && <TaskForm formData={formData} setFormData={setFormData} onSubmit={handleSubmit} onClose={closeForm} editingTask={editingTask} />}

//       {confirmState.isOpen && (
//         <div className="confirm-overlay" onClick={() => setConfirmState({ ...confirmState, isOpen: false })}>
//           <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
//             <h3>{confirmState.title}</h3>
//             <p>{confirmState.message}</p>
//             <div className="confirm-actions">
//               <button className="btn-confirm-cancel" onClick={() => setConfirmState({ ...confirmState, isOpen: false })}>Cancel</button>
//               <button className="btn-confirm-yes" onClick={confirmState.action}>Yes, Confirm</button>
//             </div>
//           </div>
//         </div>
//       )}
//       <style>{`
//         .confirm-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; z-index: 9999; }
//         .confirm-modal { background: white; border-radius: 16px; padding: 32px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2); animation: modalPopIn 0.2s ease-out; }
//         .confirm-modal h3 { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 22px; font-weight: 700; color: #0F172A; margin-bottom: 8px; }
//         .confirm-modal p { color: #64748B; font-size: 16px; margin-bottom: 24px; }
//         .confirm-actions { display: flex; gap: 12px; justify-content: center; }
//         .btn-confirm-cancel { padding: 10px 24px; background: #F1F5F9; border: none; border-radius: 10px; font-weight: 600; font-size: 14px; color: #64748B; cursor: pointer; transition: all 0.3s ease; }
//         .btn-confirm-yes { padding: 10px 24px; background: linear-gradient(135deg, #10B981, #059669); border: none; border-radius: 10px; font-weight: 600; font-size: 14px; color: white; cursor: pointer; transition: all 0.3s ease; }
//         .btn-confirm-yes:hover { transform: translateY(-2px); box-shadow: 0 4px 20px rgba(16, 185, 129, 0.3); }
//         .main-layout.dark .confirm-modal { background: #1e293b; }
//         .main-layout.dark .confirm-modal h3 { color: white; }
//         .main-layout.dark .confirm-modal p { color: #94a3b8; }
//         .main-layout.dark .btn-confirm-cancel { background: #334155; color: #94a3b8; }
//       `}</style>
//     </div>
//   );
// }
// export default TaskPage;

import { useState, useEffect } from "react";
import TaskList from "./TaskList";
import TaskForm from "./TaskForm";
import "./TaskPage.css";
import { useTheme } from './ThemeContext';

function TaskPage({ role, tasks, setTasks, currentMemberId, onRefresh }) {
  const { darkMode } = useTheme();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Recently Created");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [localTasks, setLocalTasks] = useState([]);
  const [loading, setLoading] = useState(false);

  const [confirmState, setConfirmState] = useState({ isOpen: false, title: "", message: "", action: null });
  const [formData, setFormData] = useState({ title: "", description: "", priority: "Medium", status: "Pending", deadline: "", assignee: "" });

  const currentUsername = sessionStorage.getItem('username');
  
  let loggedInUserId = parseInt(sessionStorage.getItem('currentMemberId'), 10);
  if (isNaN(loggedInUserId) || loggedInUserId <= 0) {
    loggedInUserId = role === 'leader' ? 2 : 1;
  }

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/tasks');
      if (res.ok) {
        const data = await res.json();
        const formattedData = data.map(t => ({
          ...t,
          deadline: t.due_date ? t.due_date.split('T')[0] : '', 
          assignee_name: t.assignee_name || 'Unassigned' 
        }));
        setLocalTasks(formattedData);
        if (setTasks) setTasks(formattedData); 
      }
    } catch (err) {
      console.error("Fetch tasks error:", err);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchTasks(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await fetch(`http://localhost:5000/api/tasks/${editingTask.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title, description: formData.description, priority: formData.priority, status: formData.status, due_date: formData.deadline || null, assigned_to: formData.assignee || null, requesting_user: currentUsername, requesting_role: role
          })
        });
      } else {
        const res = await fetch('http://localhost:5000/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            title: formData.title, description: formData.description, assigned_to: formData.assignee || null, due_date: formData.deadline || null, status: formData.status || 'pending', priority: formData.priority, created_by: loggedInUserId
          })
        });
        const data = await res.json();
        if (!res.ok) { alert(data.error || 'Failed to create task'); return; }
      }
      await fetchTasks();
      closeForm();
    } catch (err) {
      console.error(err);
      alert('Server error. Task not saved.');
    }
  };

  const deleteTask = (id) => {
    setConfirmState({ isOpen: true, title: "Delete Task", message: "Are you sure you want to permanently delete this task?", action: async () => {
      setConfirmState({ isOpen: false, title: "", message: "", action: null });
      try { await fetch(`http://localhost:5000/api/tasks/${id}`, { method: 'DELETE' }); await fetchTasks(); } catch (err) { console.error(err); }
    }});
  };

  const markAsCompleted = (task) => {
    setConfirmState({ isOpen: true, title: "Complete Task", message: "Are you sure you want to mark this task as completed?", action: async () => {
      setConfirmState({ isOpen: false, title: "", message: "", action: null });
      try {
        const res = await fetch(`http://localhost:5000/api/tasks/${task.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            title: task.title, 
            description: task.description, 
            priority: task.priority, 
            status: 'Completed', 
            due_date: task.deadline || null, 
            // 🔥 REMOVED assigned_to FROM HERE SO IT DOESN'T OVERWRITE
            requesting_user: currentUsername, 
            requesting_role: role
          })
        });
        if (!res.ok) { const errorData = await res.json(); alert(errorData.error || "Failed to update task"); return; }
        
        setLocalTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'Completed' } : t));
        setFilter("All");
        await fetchTasks();
        
      } catch (err) { console.error(err); }
    }});
  };

  const editTask = (task) => {
    setEditingTask(task);
    setFormData({ title: task.title, description: task.description, priority: task.priority || "Medium", status: task.status, deadline: task.deadline || '', assignee: task.assigned_to || "" });
    setShowForm(true);
  };

  const openCreateForm = () => {
    setEditingTask(null);
    setFormData({ title: "", description: "", priority: "Medium", status: "Pending", deadline: "", assignee: "" });
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditingTask(null); };

  const userFilteredTasks = localTasks.filter(task => {
    if (role === 'user' || role === 'core-member') {
      return String(task.assignee_name).toLowerCase() === String(currentUsername).toLowerCase();
    }
    return true; 
  });

  const filteredTasks = userFilteredTasks.filter((task) => {
    const matchesSearch = (task.title || '').toLowerCase().includes(search.toLowerCase()) || (task.description || '').toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || task.status?.toLowerCase() === filter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  const displayedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "Recently Created") return b.id - a.id;
    if (sortBy === "Priority") { const priorityOrder = { High: 3, Medium: 2, Low: 1 }; return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0); }
    if (sortBy === "Deadline") return new Date(a.deadline || 0) - new Date(b.deadline || 0);
    return 0;
  });

  const totalTasks = userFilteredTasks.length;
  const inProgressTasks = userFilteredTasks.filter(t => t.status === "In Progress").length;
  const completedTasks = userFilteredTasks.filter(t => t.status === "Completed").length;
  const pendingTasks = userFilteredTasks.filter(t => t.status === "Pending").length;

  return (
    <div className="task-page">
      <header className="topbar-task">
        <div className="topbar-left">
          <h1 style={{ textAlign: "left", letterSpacing: "0.5px" }} className={darkMode ? 'task-heading-dark' : 'task-heading'}>Task Management</h1>
          <p>Your assigned responsibilities, all in one place.</p>
        </div>
        <div className="topbar-actions">
          <div className="search-box-task">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." />
          </div>
          {(role === 'admin' || role === 'leader') && (
            <button className="create-task-btn" onClick={openCreateForm}><i className="fa-solid fa-plus"></i> Create Task</button>
          )}
        </div>
      </header>

      <section className="page-content">
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-icon orange"><i className="fa-solid fa-list-check"></i></div><div><strong>{totalTasks}</strong><span>My Tasks</span></div></div>
          <div className="stat-card"><div className="stat-icon orange"><i className="fa-solid fa-spinner"></i></div><div><strong>{inProgressTasks}</strong><span>In Progress</span></div></div>
          <div className="stat-card"><div className="stat-icon green"><i className="fa-regular fa-circle-check"></i></div><div><strong>{completedTasks}</strong><span>Completed</span></div></div>
          <div className="stat-card"><div className="stat-icon red"><i className="fa-regular fa-clock"></i></div><div><strong>{pendingTasks}</strong><span>Pending Review</span></div></div>
        </div>

        <div className="task-page-header"><h2>My Tasks</h2><p>Manage and track your tasks.</p></div>

        <div className="filter-bar">
          <div className="filter-tabs">
            {["All", "Pending", "In Progress", "Completed"].map((item) => (
              <button key={item} className={filter === item ? "filter-btn active" : "filter-btn"} onClick={() => setFilter(item)}>{item === "All" ? "All Tasks" : item === "Pending" ? "To Do" : item}</button>
            ))}
          </div>
          <div className="sort-section">
            <span>Sort by:</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option>Recently Created</option><option>Priority</option><option>Deadline</option></select>
          </div>
        </div>

        {loading ? <div style={{ textAlign: 'center', padding: '40px' }}>Loading tasks...</div> : <TaskList tasks={displayedTasks} onDelete={deleteTask} onEdit={editTask} onComplete={markAsCompleted} />}
      </section>

      {showForm && <TaskForm formData={formData} setFormData={setFormData} onSubmit={handleSubmit} onClose={closeForm} editingTask={editingTask} />}

      {confirmState.isOpen && (
        <div className="confirm-overlay" onClick={() => setConfirmState({ ...confirmState, isOpen: false })}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{confirmState.title}</h3>
            <p>{confirmState.message}</p>
            <div className="confirm-actions">
              <button className="btn-confirm-cancel" onClick={() => setConfirmState({ ...confirmState, isOpen: false })}>Cancel</button>
              <button className="btn-confirm-yes" onClick={confirmState.action}>Yes, Confirm</button>
            </div>
          </div>
        </div>
      )}
      <style>{`
        .confirm-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0, 0, 0, 0.6); backdrop-filter: blur(5px); display: flex; align-items: center; justify-content: center; z-index: 9999; }
        .confirm-modal { background: white; border-radius: 16px; padding: 32px; max-width: 400px; width: 90%; text-align: center; box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2); animation: modalPopIn 0.2s ease-out; }
        .confirm-modal h3 { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 22px; font-weight: 700; color: #0F172A; margin-bottom: 8px; }
        .confirm-modal p { color: #64748B; font-size: 16px; margin-bottom: 24px; }
        .confirm-actions { display: flex; gap: 12px; justify-content: center; }
        .btn-confirm-cancel { padding: 10px 24px; background: #F1F5F9; border: none; border-radius: 10px; font-weight: 600; font-size: 14px; color: #64748B; cursor: pointer; transition: all 0.3s ease; }
        .btn-confirm-yes { padding: 10px 24px; background: linear-gradient(135deg, #10B981, #059669); border: none; border-radius: 10px; font-weight: 600; font-size: 14px; color: white; cursor: pointer; transition: all 0.3s ease; }
        .btn-confirm-yes:hover { transform: translateY(-2px); box-shadow: 0 4px 20px rgba(16, 185, 129, 0.3); }
        .main-layout.dark .confirm-modal { background: #1e293b; }
        .main-layout.dark .confirm-modal h3 { color: white; }
        .main-layout.dark .confirm-modal p { color: #94a3b8; }
        .main-layout.dark .btn-confirm-cancel { background: #334155; color: #94a3b8; }
      `}</style>
    </div>
  );
}
export default TaskPage;