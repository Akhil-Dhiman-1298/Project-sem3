const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
require('dotenv').config(); 

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'akhilsql2006', 
  database: process.env.DB_NAME || 'clubpilot',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 🔥 BACKGROUND TIMER
setInterval(() => {
  const now = new Date();
  const currentTimeMs = now.getTime(); 
  const selectSql = 'SELECT id, date, time, status FROM events WHERE status IN ("upcoming", "ongoing")';
  
  db.query(selectSql, (err, events) => {
    if (err) return console.error("Timer fetch error:", err);
    events.forEach(ev => {
      if (!ev.date || !ev.time) return;
      const timeParts = ev.time.includes(' - ') ? ev.time.split(' - ') : ev.time.split('-');
      if (timeParts.length < 2) return;
      const startStr = timeParts[0].trim();
      const endStr = timeParts[1].trim();
      let dateStr = ev.date;
      if (ev.date instanceof Date) {
        dateStr = `${ev.date.getFullYear()}-${String(ev.date.getMonth() + 1).padStart(2, '0')}-${String(ev.date.getDate()).padStart(2, '0')}`;
      } else if (typeof ev.date === 'string' && ev.date.includes('T')) {
        dateStr = ev.date.split('T')[0];
      }
      const startTime = new Date(`${dateStr}T${startStr}:00`).getTime();
      const endTime = new Date(`${dateStr}T${endStr}:00`).getTime();
      let newStatus = ev.status;
      if (currentTimeMs >= endTime) newStatus = 'completed';
      else if (currentTimeMs >= startTime && currentTimeMs < endTime) newStatus = 'ongoing';
      if (newStatus !== ev.status) db.query('UPDATE events SET status = ? WHERE id = ?', [newStatus, ev.id]);
    });
  });
}, 10000); 

// ==========================================
// 🔥 AUTHENTICATION
// ==========================================
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.query('SELECT id, username, role, member_id FROM users WHERE username = ? AND password = ?', [username, password], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(results[0]);
  });
});

app.post('/api/signup', (req, res) => {
  const { username, password, email, role } = req.body;
  const sql = 'INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)';
  db.query(sql, [username, password, email, role || 'user'], (err, result) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Username already exists' });
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ success: true, userId: result.insertId });
  });
});

// ==========================================
// 🔥 PROFILE & PASSWORD API
// ==========================================
app.get('/api/users/:id', (req, res) => {
  db.query('SELECT id, username, role, email, phone, bio, location, profile_pic FROM users WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(results[0]);
  });
});

app.put('/api/users/:id', (req, res) => {
  const { email, phone, bio, location, profile_pic } = req.body;
  const sql = 'UPDATE users SET email = ?, phone = ?, bio = ?, location = ?, profile_pic = ? WHERE id = ?';
  db.query(sql, [email, phone, bio, location, profile_pic, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.put('/api/users/:id/password', (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.params.id;

  db.query('SELECT password FROM users WHERE id = ?', [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'User not found' });

    if (results[0].password !== currentPassword) {
      return res.status(400).json({ error: 'Incorrect current password' });
    }

    db.query('UPDATE users SET password = ? WHERE id = ?', [newPassword, userId], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
  });
});

// ==========================================
// 🔥 MEMBERS API
// ==========================================
app.get('/api/members', (req, res) => {
  db.query('SELECT id, username, role, created_at FROM users WHERE role != "guest"', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.patch('/api/members/:id/role', (req, res) => {
  const { role } = req.body;
  const userId = req.params.id;
  db.query('UPDATE users SET role = ? WHERE id = ?', [role, userId], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'role', 'Role Updated', ?)`;
    db.query(notifSql, [userId, `Your role has been changed to ${role.toUpperCase()}`]);
    res.json({ success: true });
  });
});

// ==========================================
// 🔥 TASKS API
// ==========================================
app.get('/api/tasks', (req, res) => {
  db.query('SELECT * FROM tasks ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/tasks', (req, res) => {
  const { title, description, assigned_to, due_date, status } = req.body;
  const numericAssignee = assigned_to ? Number(String(assigned_to).replace(/\D/g, '')) : null;
  
  const sql = 'INSERT INTO tasks (title, description, assigned_to, due_date, status) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [title, description, numericAssignee, due_date, status || 'pending'], (err, result) => {
    if (err) {
      console.error("Task Insert Error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    if (numericAssignee) {
      const notifSql = `INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, 'task', 'New Task Assigned', ?, '/tasks')`;
      db.query(notifSql, [numericAssignee, `You have been assigned a new task: ${title}`], (notifErr) => {
        if (notifErr) console.error("Notification Error:", notifErr);
      });
    }
    
    res.json({ success: true, id: result.insertId });
  });
});

app.patch('/api/tasks/:id', (req, res) => {
  const { status } = req.body;
  db.query('UPDATE tasks SET status = ? WHERE id = ?', [status, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.delete('/api/tasks/:id', (req, res) => {
  db.query('DELETE FROM tasks WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// ==========================================
// 🔥 NOTIFICATIONS API
// ==========================================
app.get('/api/notifications/:userId', (req, res) => {
  const { userId } = req.params;
  const sql = `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`;
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const formatted = results.map(n => ({
      id: n.id, type: n.type, title: n.title, message: n.message, link: n.link, isRead: n.is_read === 1, createdAt: n.created_at
    }));
    res.json(formatted);
  });
});

app.post('/api/notifications', (req, res) => {
  const { user_id, type, title, message, link } = req.body;
  const sql = `INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, ?, ?, ?, ?)`;
  db.query(sql, [user_id, type, title, message, link], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true, id: result.insertId });
  });
});

app.patch('/api/notifications/:id/read', (req, res) => {
  db.query('UPDATE notifications SET is_read = TRUE WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// ==========================================
// 🔥 ADMIN STATS & LOGS
// ==========================================
app.get('/api/admin/stats', (req, res) => {
  const stats = {};
  db.query('SELECT COUNT(*) AS total_members FROM users WHERE role != "guest"', (err, members) => {
    if (!err) stats.members = members[0].total_members;
    db.query('SELECT COUNT(*) AS total_events FROM events', (err, events) => {
      if (!err) stats.events = events[0].total_events;
      db.query('SELECT COUNT(*) AS total_tasks FROM tasks', (err, tasks) => {
        if (!err) stats.tasks = tasks[0].total_tasks;
        res.json(stats);
      });
    });
  });
});

app.get('/api/admin/logs', (req, res) => {
  db.query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// ==========================================
// 🔥 EVENTS API
// ==========================================
app.get('/api/events', (req, res) => {
  const sql = `
    SELECT 
      e.id, e.title, DATE_FORMAT(e.date, '%Y-%m-%d') AS date, e.time, e.venue, e.description, e.status, e.category, e.capacity,
      (CASE WHEN e.id <= 8 THEN e.participants ELSE (SELECT COUNT(*) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status != 'rejected') END) AS participants,
      COALESCE((SELECT JSON_ARRAYAGG(CONCAT('user_', user_id)) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status IN ('registered', 'pending', 'attended')), JSON_ARRAY()) AS participant_names,
      COALESCE((SELECT JSON_ARRAYAGG(CONCAT('user_', user_id)) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status = 'attended'), JSON_ARRAY()) AS attended_by,
      COALESCE((SELECT JSON_ARRAYAGG(CONCAT('user_', user_id)) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status = 'pending'), JSON_ARRAY()) AS pending_attendance,
      COALESCE((SELECT JSON_ARRAYAGG(CONCAT('user_', user_id)) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status = 'rejected'), JSON_ARRAY()) AS rejected_by
    FROM events e`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    const safeParse = (data) => {
      if (!data) return [];
      if (Array.isArray(data)) return data;
      try { return JSON.parse(data); } catch (e) { return []; }
    };
    const formattedEvents = results.map(event => ({
      id: event.id, title: event.title, date: event.date, time: event.time, venue: event.venue, description: event.description,
      status: event.status, category: event.category, capacity: event.capacity, participants: event.participants || 0,
      participantNames: safeParse(event.participant_names), attendedBy: safeParse(event.attended_by),
      pendingAttendance: safeParse(event.pending_attendance), rejectedBy: safeParse(event.rejected_by)
    }));
    res.json(formattedEvents);
  });
});

app.get('/api/events/:id', (req, res) => {
  const sql = `
    SELECT 
      e.id, e.title, DATE_FORMAT(e.date, '%Y-%m-%d') AS date, e.time, e.venue, e.description, e.status, e.category, e.capacity,
      (CASE WHEN e.id <= 8 THEN e.participants ELSE (SELECT COUNT(*) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status != 'rejected') END) AS participants,
      COALESCE((SELECT JSON_ARRAYAGG(CONCAT('user_', user_id)) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status IN ('registered', 'pending', 'attended')), JSON_ARRAY()) AS participant_names,
      COALESCE((SELECT JSON_ARRAYAGG(CONCAT('user_', user_id)) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status = 'attended'), JSON_ARRAY()) AS attended_by,
      COALESCE((SELECT JSON_ARRAYAGG(CONCAT('user_', user_id)) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status = 'pending'), JSON_ARRAY()) AS pending_attendance,
      COALESCE((SELECT JSON_ARRAYAGG(CONCAT('user_', user_id)) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status = 'rejected'), JSON_ARRAY()) AS rejected_by
    FROM events e WHERE e.id = ?
  `;
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(404).json({ error: 'Not found' });
    const event = results[0];
    const safeParse = (data) => {
      if (!data) return [];
      if (Array.isArray(data)) return data;
      try { return JSON.parse(data); } catch (e) { return []; }
    };
    res.json({
      id: event.id, title: event.title, date: event.date, time: event.time, venue: event.venue, description: event.description,
      status: event.status, category: event.category, capacity: event.capacity, participants: event.participants || 0,
      participantNames: safeParse(event.participant_names), attendedBy: safeParse(event.attended_by),
      pendingAttendance: safeParse(event.pending_attendance), rejectedBy: safeParse(event.rejected_by)
    });
  });
});

// 🔥 EVENT CREATE + NOTIFICATION TO ALL USERS
app.post('/api/events', (req, res) => {
  const { title, date, time, venue, description, status, category, capacity, created_by } = req.body;
  const creatorId = created_by || 1; 
  
  const sql = 'INSERT INTO events (title, date, time, venue, description, status, category, capacity, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
  
  db.query(sql, [title, date, time, venue, description, status, category, capacity, creatorId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const newEventId = result.insertId;

    // Sabhi normal users ko notification bhejo
    db.query('SELECT id FROM users WHERE role = "user"', (err, users) => {
      if (!err && users.length > 0) {
        const values = users.map(u => [
          u.id, 
          'event', 
          'New Event Created', 
          `A new event "${title}" has been scheduled on ${date}. Register now!`, 
          `/events`
        ]);
        
        const notifSql = 'INSERT INTO notifications (user_id, type, title, message, link) VALUES ?';
        db.query(notifSql, [values], (notifErr) => {
          if (notifErr) console.error("Bulk Notification Error:", notifErr);
        });
      }
    });

    res.json({ success: true, id: newEventId });
  });
});

app.put('/api/events/:id', (req, res) => {
  const { id } = req.params;
  const { title, date, time, venue, description, status, category, capacity } = req.body;
  db.query('UPDATE events SET title=?, date=?, time=?, venue=?, description=?, status=?, category=?, capacity=? WHERE id=?', [title, date, time, venue, description, status, category, capacity, id], (err) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ success: true });
  });
});

app.patch('/api/events/:id', (req, res) => {
  const { id } = req.params;
  const { add_participant, remove_participant, status, mark_attendance } = req.body;

  if (status !== undefined) {
    db.query('UPDATE events SET status = ? WHERE id = ?', [status, id]);
  }

  if (add_participant) {
    const numericId = String(add_participant).replace(/\D/g, ''); 
    db.query('INSERT IGNORE INTO event_participants (event_id, user_id, attendance_status) VALUES (?, ?, "registered")', [id, numericId], (err) => {
      if (err && err.sqlState === '45000') {
        console.log("Capacity block error:", err.sqlMessage);
      }
      const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'event', 'Event Registration', ?)`;
      db.query(notifSql, [numericId, `You registered for event ID: ${id}`]);
    });
  }

  if (remove_participant) {
    const numericId = String(remove_participant).replace(/\D/g, '');
    db.query('DELETE FROM event_participants WHERE event_id = ? AND user_id = ?', [id, numericId]);
  }

  if (mark_attendance) {
    const numericId = String(mark_attendance).replace(/\D/g, '');
    db.query('UPDATE event_participants SET attendance_status = "pending" WHERE event_id = ? AND user_id = ?', [id, numericId]);
  }

  res.json({ success: true });
});

app.patch('/api/events/:id/approve-attendance', (req, res) => {
  const { id } = req.params;
  const { member_id } = req.body;
  if (!member_id) return res.status(400).json({ error: 'member_id required' });
  const numericId = String(member_id).replace(/\D/g, ''); 
  db.query(`UPDATE event_participants SET attendance_status = 'attended' WHERE event_id = ? AND user_id = ?`, [id, numericId], (err) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    
    const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'event', 'Attendance Approved', ?)`;
    db.query(notifSql, [numericId, `Your attendance for event ID ${id} has been approved.`]);

    res.json({ success: true });
  });
});

app.patch('/api/events/:id/reject-attendance', (req, res) => {
  const { id } = req.params;
  const { member_id } = req.body;
  if (!member_id) return res.status(400).json({ error: 'member_id required' });
  const numericId = String(member_id).replace(/\D/g, '');
  db.query(`UPDATE event_participants SET attendance_status = 'rejected' WHERE event_id = ? AND user_id = ?`, [id, numericId], (err) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ success: true });
  });
});

app.delete('/api/events/:id', (req, res) => {
  db.query('DELETE FROM events WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ success: true });
  });
});

app.get('/api/events-slots', (req, res) => {
  const sql = `SELECT id, title, date, status, capacity, participants, GetAvailableSlots(id) AS slots_left FROM events`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/events-summary', (req, res) => {
  const sql = `SELECT * FROM view_event_summary`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));