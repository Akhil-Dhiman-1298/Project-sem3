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

const getUserIdByUsername = (username, callback) => {
  db.query('SELECT id FROM users WHERE username = ?', [username], (err, results) => {
    if (err || results.length === 0) return callback(err, null);
    callback(null, results[0].id);
  });
};

const nextMemberNo = (isCore, skipId, done) => {
  const range = isCore
    ? 'member_id >= 100 AND member_id < 200'
    : '(member_id < 100 OR member_id >= 200)';
    
  db.query(`SELECT MAX(member_id) AS maxId FROM users WHERE ${range} AND id != ?`, [skipId], (err, r) => {
    if (err) return done(err);
    const max = r[0].maxId;
    if (isCore) {
      return done(null, max ? max + 1 : 100);
    } else {
      const nextVal = max === 99 ? 200 : (max || 0) + 1;
      done(null, nextVal);
    }
  });
};

setInterval(() => {
  const currentTimeMs = Date.now();
  const selectSql = `SELECT id, DATE_FORMAT(date, '%Y-%m-%d') AS date, start_time, end_time, status FROM events WHERE status IN ('upcoming', 'ongoing')`;
  db.query(selectSql, (err, events) => {
    if (err) return console.error("Timer fetch error:", err);
    events.forEach(ev => {
      if (!ev.start_time || !ev.end_time) return;
      const startTime = new Date(`${ev.date}T${ev.start_time}`).getTime();
      const endTime = new Date(`${ev.date}T${ev.end_time}`).getTime();
      let newStatus = ev.status;
      if (currentTimeMs >= endTime) newStatus = 'completed';
      else if (currentTimeMs >= startTime) newStatus = 'ongoing';
      if (newStatus !== ev.status) db.query('UPDATE events SET status = ? WHERE id = ?', [newStatus, ev.id]);
    });
  });
}, 10000);

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  db.query('SELECT id, username, role, member_id FROM users WHERE username = ? AND password = ?', [username, password], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(results[0]);
  });
});

app.post('/api/signup', (req, res) => {
  const { username, password, email, phone, role, bio, location } = req.body;
  const isCore = role === 'core-member' || username.toLowerCase().includes('member');
  
  nextMemberNo(isCore, 0, (err, memberId) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    
    const sql = 'INSERT INTO users (username, password, email, phone, role, bio, location, member_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [username, password, email, phone || null, role || 'user', bio || null, location || null, memberId], (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Username already exists' });
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true, userId: result.insertId, memberId: memberId });
    });
  });
});

app.get('/api/users/:id', (req, res) => {
  db.query('SELECT id, username, role, email, phone, bio, location, profile_pic, member_id FROM users WHERE id = ?', [req.params.id], (err, results) => {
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
    if (results[0].password !== currentPassword) return res.status(400).json({ error: 'Incorrect current password' });
    db.query('UPDATE users SET password = ? WHERE id = ?', [newPassword, userId], (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    });
  });
});

app.get('/api/members', (req, res) => {
  db.query("SELECT id, username, role, created_at, member_id FROM users WHERE role != 'guest'", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.patch('/api/members/:id/role', (req, res) => {
  const { role } = req.body;
  const userId = req.params.id;
  
  if (role === 'admin' || role === 'leader') return res.status(403).json({ error: 'Cannot assign admin or leader roles.' });

  db.query('SELECT username, role AS old_role FROM users WHERE id = ?', [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'User not found' });
    
    const { username, old_role } = results[0];
    if (old_role === 'admin' || old_role === 'leader') {
      return res.status(403).json({ error: 'Admin and Leader roles cannot be changed.' });
    }

    const isCore = role === 'core-member' || username.toLowerCase().includes('member');
    
    nextMemberNo(isCore, userId, (err, memberId) => {
      if (err) return res.status(500).json({ error: err.message });
      
      db.query('UPDATE users SET role = ?, member_id = ? WHERE id = ?', [role, memberId, userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'role', 'Role Updated', ?)`;
        db.query(notifSql, [userId, `Your role has been changed to ${role.toUpperCase()}`]);
        
        res.json({ success: true });
      });
    });
  });
});

app.get('/api/tasks', (req, res) => {
  const sql = `
    SELECT t.*, u.username AS assignee_name 
    FROM tasks t 
    LEFT JOIN users u ON u.id = t.assigned_to 
    ORDER BY t.created_at DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/tasks', (req, res) => {
  const { title, description, assigned_to, due_date, status, priority, created_by } = req.body;
  
  const insertTask = (assigneeId) => {
    const sql = 'INSERT INTO tasks (title, description, assigned_to, due_date, status, priority, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [title, description, assigneeId, due_date || null, status || 'pending', priority || 'Medium', created_by || 1], (err, result) => {
      if (err) {
        console.error("Task Insert Error:", err);
        return res.status(500).json({ error: err.message });
      }
      if (assigneeId) {
        const notifSql = `INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, 'task', 'New Task Assigned', ?, '/tasks')`;
        db.query(notifSql, [assigneeId, `You have been assigned a new task: ${title}`]);
      }
      res.json({ success: true, id: result.insertId });
    });
  };

  if (assigned_to) {
    getUserIdByUsername(assigned_to, (err, id) => {
      if (err || !id) return res.status(404).json({ error: 'Assignee username not found' });
      insertTask(id);
    });
  } else {
    insertTask(null);
  }
});

app.patch('/api/tasks/:id', (req, res) => {
  const { title, description, priority, status, due_date, assigned_to, requesting_user, requesting_role } = req.body;
  
  db.query('SELECT assigned_to FROM tasks WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Task not found' });
    
    const taskOwnerId = results[0].assigned_to;
    
    const checkPermissionAndUpdate = (requesterId) => {
      if (requesting_role?.toLowerCase() !== 'admin' && requesting_role?.toLowerCase() !== 'leader') {
        if (requesterId !== taskOwnerId) {
          return res.status(403).json({ error: 'Access Denied: You can only update your own tasks.' });
        }
      }
      
      const updateTask = (assigneeId) => {
        const sql = 'UPDATE tasks SET title = ?, description = ?, priority = ?, status = ?, due_date = ?, assigned_to = ? WHERE id = ?';
        db.query(sql, [title, description, priority, status, due_date || null, assigneeId, req.params.id], (err) => {
          if (err) {
            console.error('Task Update Error:', err);
            return res.status(500).json({ error: err.message });
          }
          res.json({ success: true });
        });
      };

      if (assigned_to !== undefined) {
        if (assigned_to) {
          getUserIdByUsername(assigned_to, (err, id) => {
            updateTask(id || null);
          });
        } else {
          updateTask(null);
        }
      } else {
        updateTask(taskOwnerId);
      }
    };

    if (requesting_user) {
      getUserIdByUsername(requesting_user, (err, id) => {
        checkPermissionAndUpdate(id);
      });
    } else {
      checkPermissionAndUpdate(null);
    }
  });
});

app.delete('/api/tasks/:id', (req, res) => {
  db.query('DELETE FROM tasks WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.get('/api/notifications/:userId', (req, res) => {
  const userId = parseInt(req.params.userId, 10);
  if (isNaN(userId)) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  const sql = 'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC';
  
  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Fetch Notifications Error:", err);
      return res.status(500).json({ error: err.message });
    }
    
    const formatted = results.map(n => ({
      id: n.id, 
      user_id: n.user_id, 
      type: n.type, 
      title: n.title, 
      message: n.message, 
      link: n.link, 
      isRead: n.is_read === 1 || n.is_read === true,
      createdAt: n.created_at
    }));
    
    res.json(formatted);
  });
});

app.post('/api/notifications', (req, res) => {
  const { user_id, type, title, message, link } = req.body;
  const sql = 'INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, ?, ?, ?, ?)';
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

app.get('/api/admin/stats', (req, res) => {
  const sql = `SELECT
    (SELECT COUNT(*) FROM users WHERE role != 'guest') AS members,
    (SELECT COUNT(*) FROM events) AS events,
    (SELECT COUNT(*) FROM tasks) AS tasks,
    (SELECT COUNT(*) FROM event_participants WHERE attendance_status = 'pending') AS pending_attendance,
    (SELECT COUNT(*) FROM events WHERE status = 'upcoming') AS upcoming_events`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results[0]);
  });
});

app.get('/api/admin/pending-attendance', (req, res) => {
  const sql = `
    SELECT ep.event_id, u.id AS user_id, ep.attendance_status, e.title AS event_title, e.date AS event_date, e.venue AS event_venue, e.category AS event_category, u.username AS member_name, u.email AS member_email, u.role AS member_role
    FROM event_participants ep
    JOIN events e ON e.id = ep.event_id
    JOIN users u ON u.id = ep.user_id
    WHERE ep.attendance_status = 'pending'
    ORDER BY e.date DESC`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/admin/tasks', (req, res) => {
  db.query('SELECT * FROM tasks ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/admin/ongoing-events', (req, res) => {
  db.query("SELECT * FROM view_event_summary WHERE status = 'ongoing'", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/admin/workflow', (req, res) => {
  const { leader_id, type, message, deadline } = req.body;
  if (!leader_id || !message || !deadline) return res.status(400).json({ error: 'Leader, message and deadline are required' });

  const title = `${type} Request`;
  const sql = `INSERT INTO tasks (title, description, assigned_to, due_date, status, priority, created_by) VALUES (?, ?, ?, ?, 'Pending', 'High', ?)`;
  db.query(sql, [title, `Admin request: ${message}`, leader_id, deadline, 1], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    const notifSql = `INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, 'task', 'New Admin Request', ?, '/tasks')`;
    db.query(notifSql, [leader_id, `Admin has requested: ${title}. Due by ${deadline}.`]);
    res.json({ success: true, id: result.insertId });
  });
});

app.get('/api/admin/logs', (req, res) => {
  db.query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

const people = (statuses) => `COALESCE((SELECT JSON_ARRAYAGG(CONCAT(u.role, '_', u.member_id))
  FROM event_participants ep JOIN users u ON u.id = ep.user_id
  WHERE ep.event_id = e.id AND ep.attendance_status IN (${statuses})), JSON_ARRAY())`;

const verifiedPeople = `COALESCE((SELECT JSON_ARRAYAGG(CONCAT(u.role, '_', u.member_id))
  FROM users u
  WHERE u.id IN (
    SELECT ep_sub.user_id 
    FROM event_participants ep_sub 
    WHERE ep_sub.event_id = e.id AND ep_sub.verified_by_core_member = 1
  )), JSON_ARRAY())`;

const EVENT_SQL = `
  SELECT e.id, e.title, DATE_FORMAT(e.date, '%Y-%m-%d') AS date,
    CONCAT(TIME_FORMAT(e.start_time, '%H:%i'), ' - ', TIME_FORMAT(e.end_time, '%H:%i')) AS time,
    e.venue, e.description, e.status, e.category, e.capacity,
    CASE 
      WHEN e.id <= 8 THEN 20 
      ELSE (SELECT COUNT(*) FROM event_participants ep WHERE ep.event_id = e.id AND ep.attendance_status != 'rejected') 
    END AS participants,
    ${people("'registered', 'pending', 'attended'")} AS participantNames,
    ${people("'attended'")} AS attendedBy,
    ${people("'pending'")} AS pendingAttendance,
    ${people("'rejected'")} AS rejectedBy,
    ${verifiedPeople} AS verifiedByCore
  FROM events e`;

const formatEvent = (event) => {
  const list = (data) => (typeof data === 'string' ? JSON.parse(data) : data || []);
  return {
    ...event,
    participantNames: list(event.participantNames), 
    attendedBy: list(event.attendedBy),
    pendingAttendance: list(event.pendingAttendance), 
    rejectedBy: list(event.rejectedBy),
    verifiedByCore: list(event.verifiedByCore)
  };
};

const splitTime = (time) => {
  const [start, end] = (time || '').split('-').map(s => s.trim());
  return [start || null, end || null];
};

app.get('/api/events', (req, res) => {
  db.query(EVENT_SQL, (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json(results.map(formatEvent));
  });
});

app.get('/api/events/:id', (req, res) => {
  db.query(`${EVENT_SQL} WHERE e.id = ?`, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(formatEvent(results[0]));
  });
});

app.post('/api/events', (req, res) => {
  const { title, date, time, venue, description, status, category, capacity, created_by } = req.body;
  const sql = `INSERT INTO events (title, date, start_time, end_time, venue, description, status, category, capacity, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  db.query(sql, [title, date, ...splitTime(time), venue, description, status || 'upcoming', category, capacity, created_by || 1], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    
    db.query("SELECT id FROM users WHERE role IN ('user', 'core-member')", (err, users) => {
      if (!err && users.length > 0) {
        const values = users.map(u => [u.id, 'event', 'New Event Created', `A new event "${title}" has been scheduled on ${date}. Register now!`, '/events']);
        db.query('INSERT INTO notifications (user_id, type, title, message, link) VALUES ?', [values], (notifErr) => {
          if (notifErr) console.error("Bulk Notification Error:", notifErr);
        });
      }
    });
    res.json({ success: true, id: result.insertId });
  });
});

app.put('/api/events/:id', (req, res) => {
  const { title, date, time, venue, description, status, category, capacity } = req.body;
  const sql = 'UPDATE events SET title=?, date=?, start_time=?, end_time=?, venue=?, description=?, status=?, category=?, capacity=? WHERE id=?';
  db.query(sql, [title, date, ...splitTime(time), venue, description, status, category, capacity, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ success: true });
  });
});

const memberNo = (value) => String(value).split('_').pop();
const USER_BY_MEMBER = '(SELECT id FROM users WHERE member_id = ?)';

app.patch('/api/events/:id', (req, res) => {
  const { id } = req.params;
  const { add_participant, remove_participant, status, mark_attendance } = req.body;
  if (status !== undefined) db.query('UPDATE events SET status = ? WHERE id = ?', [status, id]);

  if (add_participant) {
    db.query('SELECT id, username FROM users WHERE member_id = ?', [memberNo(add_participant)], (err, users) => {
      if (err || users.length === 0) return;
      db.query("INSERT IGNORE INTO event_participants (event_id, user_id, attendance_status) VALUES (?, ?, 'registered')", [id, users[0].id], (err, result) => {
        if (err) return console.log("Registration blocked:", err.sqlMessage);
        if (result.affectedRows === 0) return;
        const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'event', 'Event Registration', ?)`;
        db.query(notifSql, [users[0].id, `User registered for event ID: ${id}`]);
      });
    });
  }
  if (remove_participant) {
    db.query(`DELETE FROM event_participants WHERE event_id = ? AND user_id = ${USER_BY_MEMBER}`, [id, memberNo(remove_participant)]);
  }
  if (mark_attendance) {
    db.query(`UPDATE event_participants SET attendance_status = 'pending' WHERE event_id = ? AND user_id = ${USER_BY_MEMBER}`, [id, memberNo(mark_attendance)]);
  }
  res.json({ success: true });
});

// 🔥 FIXED ROUTE: Removed strict 'ongoing' check and fixed ID mapping
app.get('/api/core-member/pending-verifications', (req, res) => {
  const sql = `
    SELECT 
      ep.event_id, 
      u.member_id AS user_member_id, 
      u.username, 
      e.title AS event_title, 
      DATE_FORMAT(e.date, '%Y-%m-%d') AS event_date
    FROM event_participants ep
    JOIN events e ON e.id = ep.event_id
    JOIN users u ON u.id = ep.user_id
    WHERE ep.attendance_status = 'pending' 
      AND (ep.verified_by_core_member = 0 OR ep.verified_by_core_member IS NULL)
    ORDER BY e.date DESC
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Verification Fetch Error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// 🔥 FIXED ROUTE: Handles both member_id and user_id from frontend
app.patch('/api/events/:id/verify-attendance', (req, res) => {
  const { id } = req.params;
  const { member_id, requesting_role } = req.body;
  
  if (requesting_role !== 'core-member' && requesting_role !== 'admin' && requesting_role !== 'leader') {
    return res.status(403).json({ error: 'Only core members can verify attendance.' });
  }

  const numericId = String(member_id).split('_').pop();
  
  const sql = `
    UPDATE event_participants ep 
    JOIN users u ON u.id = ep.user_id 
    SET ep.verified_by_core_member = 1 
    WHERE ep.event_id = ? AND (u.member_id = ? OR u.id = ?)
  `;
  
  db.query(sql, [id, numericId, numericId], (err) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    res.json({ success: true });
  });
});

app.patch('/api/events/:id/approve-attendance', (req, res) => {
  const { id } = req.params;
  const { member_id } = req.body;
  if (!member_id) return res.status(400).json({ error: 'member_id required' });
  db.query('SELECT id, username FROM users WHERE member_id = ?', [memberNo(member_id)], (err, users) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    db.query("UPDATE event_participants SET attendance_status = 'attended' WHERE event_id = ? AND user_id = ?", [id, users[0].id], (err) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'event', 'Attendance Approved', ?)`;
      db.query(notifSql, [users[0].id, `Attendance approved for event ID: ${id}`]);
      res.json({ success: true });
    });
  });
});

app.patch('/api/events/:id/reject-attendance', (req, res) => {
  const { member_id } = req.body;
  if (!member_id) return res.status(400).json({ error: 'member_id required' });
  db.query(`UPDATE event_participants SET attendance_status = 'rejected' WHERE event_id = ? AND user_id = ${USER_BY_MEMBER}`, [req.params.id, memberNo(member_id)], (err) => {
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
  db.query('SELECT * FROM view_event_summary', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/events-summary', (req, res) => {
  db.query('SELECT * FROM view_event_summary', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/users/:id/profile-stats', async (req, res) => {
  const userId = req.params.id;
  const q = db.promise();
  const count = async (sql, params) => {
    const [rows] = await q.query(sql, params);
    return rows[0].c;
  };

  try {
    const [u] = await q.query('SELECT username, role, created_at FROM users WHERE id = ?', [userId]);
    if (u.length === 0) return res.status(404).json({ error: 'User not found' });
    const { username, role, created_at } = u[0];
    const isStaff = ['admin', 'leader'].includes(String(role).toLowerCase());
    const result = { role, memberSince: created_at, activity: [] };

    if (isStaff) {
      result.eventsOrganized = await count('SELECT COUNT(*) AS c FROM events WHERE created_by = ?', [userId]);
      result.tasksCreated = await count("SELECT COUNT(*) AS c FROM tasks WHERE created_by = ? OR description LIKE '%Admin request:%'", [userId]);
      const [act] = await q.query("SELECT id, title, DATE_FORMAT(date, '%Y-%m-%d') AS event_date, 'organized' AS kind FROM events WHERE created_by = ? ORDER BY date DESC LIMIT 20", [userId]);
      result.activity = act;
    } else {
      result.eventsJoined = await count("SELECT COUNT(*) AS c FROM event_participants WHERE user_id = ? AND attendance_status != 'rejected'", [userId]);
      result.eventsAttended = await count("SELECT COUNT(*) AS c FROM event_participants WHERE user_id = ? AND attendance_status = 'attended'", [userId]);
      result.tasksCompleted = await count("SELECT COUNT(*) AS c FROM tasks WHERE assigned_to = ? AND LOWER(status) = 'completed'", [userId]);
      const [act] = await q.query(`SELECT e.id, e.title, DATE_FORMAT(e.date, '%Y-%m-%d') AS event_date, ep.attendance_status AS kind
        FROM event_participants ep JOIN events e ON e.id = ep.event_id
        WHERE ep.user_id = ? ORDER BY e.date DESC LIMIT 20`, [userId]);
      result.activity = act;
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/tasks/:id/creator', (req, res) => {
  const { created_by } = req.body;
  db.query('UPDATE tasks SET created_by = ? WHERE id = ?', [created_by, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));