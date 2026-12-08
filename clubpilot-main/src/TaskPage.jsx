import { useState } from "react";
import TaskList from "./TaskList";
import TaskForm from "./TaskForm";
import "./TaskPage.css";
import { useTheme } from './ThemeContext';

function TaskPage({ role, tasks, setTasks }) {
  const { darkMode } = useTheme();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Recently Created");
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // 🔥 Confirmation Popup State
  const [confirmTask, setConfirmTask] = useState(null);

  const [formData, setFormData] = useState({
    title: "", description: "", priority: "Medium", status: "Pending", deadline: "", assignee: ""
  });

  const currentUserId = sessionStorage.getItem('userId');

  const handleConfirmComplete = async () => {
    if (!confirmTask) return;
    try {
      await fetch(`http://localhost:5000/api/tasks/${confirmTask.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: "Completed" })
      });
      setTasks(tasks.map(t => t.id === confirmTask.id ? { ...t, status: "Completed" } : t));
      setConfirmTask(null); 
    } catch (err) {
      console.error("Error updating status", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const taskPayload = {
      title: formData.title,
      description: formData.description,
      assigned_to: formData.assignee, 
      due_date: formData.deadline,
      status: formData.status
    };

    try {
      if (editingTask) {
        await fetch(`http://localhost:5000/api/tasks/${editingTask.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: formData.status })
        });
      } else {
        await fetch('http://localhost:5000/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(taskPayload)
        });
      }
      
      const res = await fetch('http://localhost:5000/api/tasks');
      const newData = await res.json();
      setTasks(newData); 
      closeForm();
    } catch (err) {
      console.error("Error saving task", err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/tasks/${id}`, { method: 'DELETE' });
      setTasks(tasks.filter((task) => task.id !== id));
    } catch (err) {
      console.error("Error deleting task", err);
    }
  };

  const editTask = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      priority: task.priority || "Medium",
      status: task.status,
      deadline: task.due_date || "", 
      assignee: task.assigned_to || ""
    });
    setShowForm(true);
  };

  const openCreateForm = () => {
    setEditingTask(null);
    setFormData({ title: "", description: "", priority: "Medium", status: "Pending", deadline: "", assignee: "" });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  const userSpecificTasks = tasks.filter(task => {
    if (role === 'user' || role === 'user1') {
      return String(task.assigned_to) === String(currentUserId);
    }
    return true; 
  });

  const filteredTasks = userSpecificTasks.filter((task) => {
    const matchesSearch =
      task.title?.toLowerCase().includes(search.toLowerCase()) ||
      task.description?.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || task.status === filter;
    return matchesSearch && matchesFilter;
  });

  const displayedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "Recently Created") return b.id - a.id;
    if (sortBy === "Priority") {
      const priorityOrder = { High: 3, Medium: 2, Low: 1 };
      return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
    }
    if (sortBy === "Deadline") return new Date(a.due_date) - new Date(b.due_date);
    return 0;
  });

  const totalTasks = userSpecificTasks.length;
  const inProgressTasks = userSpecificTasks.filter(t => t.status === "In Progress").length;
  const completedTasks = userSpecificTasks.filter(t => t.status === "Completed").length;
  const pendingTasks = userSpecificTasks.filter(t => t.status === "Pending").length;

  return (
    <div className="task-page">
      <header className="topbar-task">
        <div className="topbar-left">
          <h1 style={{ textAlign: "left", letterSpacing: "0.5px" }} className={darkMode ? 'task-heading-dark' : 'task-heading'}>
            Task Management
          </h1>
          <p>Lead your team, manage tasks and keep your club on track.</p>
        </div>
        <div className="topbar-actions">
          <div className="search-box-task">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks..." />
          </div>
          {(role === 'admin' || role === 'leader') && (
            <button className="create-task-btn" onClick={openCreateForm}>
              <i className="fa-solid fa-plus"></i> Create Task
            </button>
          )}
        </div>
      </header>

      <section className="page-content">
        <div className="stats-grid">
          <div className="stat-card"><div className="stat-icon orange"><i className="fa-solid fa-list-check"></i></div><div><strong>{totalTasks}</strong><span>Total Tasks</span></div></div>
          <div className="stat-card"><div className="stat-icon orange"><i className="fa-solid fa-spinner"></i></div><div><strong>{inProgressTasks}</strong><span>In Progress</span></div></div>
          <div className="stat-card"><div className="stat-icon green"><i className="fa-regular fa-circle-check"></i></div><div><strong>{completedTasks}</strong><span>Completed</span></div></div>
          <div className="stat-card"><div className="stat-icon red"><i className="fa-regular fa-clock"></i></div><div><strong>{pendingTasks}</strong><span>Pending Review</span></div></div>
        </div>

        <div className="task-page-header"><h2>Task Management</h2><p>Manage and track your club tasks.</p></div>

        <div className="filter-bar">
          <div className="filter-tabs">
            {["All", "Pending", "In Progress", "Completed"].map((item) => (
              <button key={item} className={filter === item ? "filter-btn active" : "filter-btn"} onClick={() => setFilter(item)}>
                {item === "All" ? "All Tasks" : item === "Pending" ? "To Do" : item}
              </button>
            ))}
          </div>
          <div className="sort-section">
            <span>Sort by:</span>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option>Recently Created</option>
              <option>Priority</option>
              <option>Deadline</option>
            </select>
          </div>
        </div>

        <TaskList 
          tasks={displayedTasks} 
          onDelete={deleteTask} 
          onEdit={editTask} 
          onRequestComplete={setConfirmTask} 
          role={role}
        />
      </section>

      {showForm && (
        <TaskForm formData={formData} setFormData={setFormData} onSubmit={handleSubmit} onClose={closeForm} editingTask={editingTask} />
      )}

      {confirmTask && (
        <div className="confirm-overlay" onClick={() => setConfirmTask(null)}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Mark Task Completed</h3>
            <p>Are you sure you want to mark <strong>"{confirmTask.title}"</strong> as completed?</p>
            <div className="confirm-actions">
              <button className="btn-confirm-cancel" onClick={() => setConfirmTask(null)}>Cancel</button>
              <button className="btn-confirm-yes" onClick={handleConfirmComplete}>Yes, Mark Completed</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TaskPage;