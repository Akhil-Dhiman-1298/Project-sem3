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

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Medium",
    status: "Pending",
    deadline: "",
    assignee: ""
  });

  const currentUsername = sessionStorage.getItem('username');

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/tasks');
      if (res.ok) {
        const data = await res.json();
        const formattedData = data.map(t => ({
          ...t,
          deadline: t.due_date ? t.due_date.split('T')[0] : '', 
          assignee_name: t.assigned_to || 'Unassigned' 
        }));

        setLocalTasks(formattedData);
        if (setTasks) setTasks(formattedData); 
      }
    } catch (err) {
      console.error("Fetch tasks error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await fetch(`http://localhost:5000/api/tasks/${editingTask.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title:       formData.title,
            description: formData.description,
            priority:    formData.priority,
            status:      formData.status,
            due_date:    formData.deadline || null,
            assigned_to: formData.assignee || null,
            requesting_user: currentUsername,
            requesting_role: role
          })
        });
      } else {
        const res = await fetch('http://localhost:5000/api/tasks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formData.title,
            description: formData.description,
            assigned_to: formData.assignee || null, 
            due_date: formData.deadline || null,
            status: formData.status || 'pending',
            priority: formData.priority
          })
        });

        const data = await res.json();
        if (!res.ok) {
          alert(data.error || 'Failed to create task');
          return;
        }
      }
      
      await fetchTasks();
      closeForm();
    } catch (err) {
      console.error(err);
      alert('Server error. Task not saved.');
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await fetch(`http://localhost:5000/api/tasks/${id}`, { method: 'DELETE' });
      await fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const markAsCompleted = async (task) => {
    if (!window.confirm("Are you sure you want to mark this task as completed?")) return;
    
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
          assigned_to: task.assigned_to,
          requesting_user: currentUsername,
          requesting_role: role
        })
      });

      if (!res.ok) {
        const errorData = await res.json();
        alert(errorData.error || "Failed to update task");
        return;
      }

      await fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const editTask = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description,
      priority: task.priority || "Medium",
      status: task.status,
      deadline: task.deadline || '', 
      assignee: task.assigned_to || "" 
    });
    setShowForm(true);
  };

  const openCreateForm = () => {
    setEditingTask(null);
    setFormData({
      title: "",
      description: "",
      priority: "Medium",
      status: "Pending",
      deadline: "",
      assignee: ""
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingTask(null);
  };

  // 🔥 FILTER: Agar user hai, toh sirf uske tasks dikhao
  const userFilteredTasks = localTasks.filter(task => {
    if (role === 'user') {
      return task.assigned_to === currentUsername;
    }
    return true; // Admin/Leader sab dekhe
  });

  const filteredTasks = userFilteredTasks.filter((task) => {
    const matchesSearch =
      (task.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (task.description || '').toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "All" || task.status?.toLowerCase() === filter.toLowerCase();
    return matchesSearch && matchesFilter;
  });

  const displayedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === "Recently Created") return b.id - a.id;
    if (sortBy === "Priority") {
      const priorityOrder = { High: 3, Medium: 2, Low: 1 };
      return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
    }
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
          <h1 
            style={{ textAlign: "left", letterSpacing: "0.5px" }} 
            className={darkMode ? 'task-heading-dark' : 'task-heading'}
          >
            Task Management
          </h1>
          <p>Your assigned responsibilities, all in one place.</p>
        </div>

        <div className="topbar-actions">
          <div className="search-box-task">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
            />
          </div>

          {/* 🔥 SIRF ADMIN AUR LEADER KE LIYE CREATE BUTTON */}
          {(role === 'admin' || role === 'leader') && (
            <button className="create-task-btn" onClick={openCreateForm}>
              <i className="fa-solid fa-plus"></i> Create Task
            </button>
          )}
        </div>
      </header>

      <section className="page-content">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon orange"><i className="fa-solid fa-list-check"></i></div>
            <div><strong>{totalTasks}</strong><span>My Tasks</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange"><i className="fa-solid fa-spinner"></i></div>
            <div><strong>{inProgressTasks}</strong><span>In Progress</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><i className="fa-regular fa-circle-check"></i></div>
            <div><strong>{completedTasks}</strong><span>Completed</span></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon red"><i className="fa-regular fa-clock"></i></div>
            <div><strong>{pendingTasks}</strong><span>Pending Review</span></div>
          </div>
        </div>

        <div className="task-page-header">
          <h2>My Tasks</h2>
          <p>Manage and track your tasks.</p>
        </div>

        <div className="filter-bar">
          <div className="filter-tabs">
            {["All", "Pending", "In Progress", "Completed"].map((item) => (
              <button
                key={item}
                className={filter === item ? "filter-btn active" : "filter-btn"}
                onClick={() => setFilter(item)}
              >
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

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>Loading tasks...</div>
        ) : (
          <TaskList
            tasks={displayedTasks}
            onDelete={deleteTask}
            onEdit={editTask}
            onComplete={markAsCompleted} 
          />
        )}
      </section>

      {showForm && (
        <TaskForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleSubmit}
          onClose={closeForm}
          editingTask={editingTask}
        />
      )}
    </div>
  );
}

export default TaskPage;