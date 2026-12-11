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

// BACKGROUND TIMER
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


app.post('/api/login',(req, res)=>{
  const {username,password}=req.body;
  db.query('SELECT id, username, role, member_id FROM users WHERE username = ? AND password = ?', [username, password], (err, results) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (results.length === 0) return res.status(401).json({ error: 'Invalid credentials' });
    res.json(results[0]);
  });
});

// Smart signup: Users 1-99 & 200+, Members 100-199
app.post('/api/signup', (req, res) => {
  const { username, password, email, role, bio, location } = req.body;
  
  const isMemberAccount = role === 'core-member' || username.toLowerCase().includes('member');
  
  let maxIdSql;
  if (isMemberAccount) {
    // Core Members: Look strictly between 100 and 199
    maxIdSql = "SELECT MAX(CAST(member_id AS UNSIGNED)) AS maxId FROM users WHERE member_id >= 100 AND member_id < 200";
  } else {
    // Regular Users: Look at 1-99 AND 200+
    maxIdSql = "SELECT MAX(CAST(member_id AS UNSIGNED)) AS maxId FROM users WHERE (member_id > 0 AND member_id < 100) OR member_id >= 200";
  }

  db.query(maxIdSql, (err, result) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    
    let nextMemberId;
    if (isMemberAccount) {
      nextMemberId = result[0].maxId ? result[0].maxId + 1 : 100; // Start at 100
    } else {
      // If they already crossed 99, start at 200. Otherwise normal 1, 2, 3...
      const currentMax = result[0].maxId || 0;
      nextMemberId = currentMax >= 200 ? currentMax + 1 : (currentMax >= 99 ? 200 : currentMax + 1);
      if (nextMemberId === 0) nextMemberId = 1;
    }

    const sql = 'INSERT INTO users (username, password, email, role, bio, location, member_id) VALUES (?, ?, ?, ?, ?, ?, ?)';
    
    db.query(sql, [username, password, email, role || 'user', bio || null, location || null, String(nextMemberId)], (err, insertResult) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Username already exists' });
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ success: true, userId: insertResult.insertId, memberId: nextMemberId });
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
  const {currentPassword,newPassword}=req.body;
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

app.get('/api/members', (req, res) => {
  db.query('SELECT id, username, role, created_at, member_id FROM users WHERE role != "guest"', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Smart Role Change: Recalculate into strict zones
app.patch('/api/members/:id/role', (req, res) => {
  const { role } = req.body;
  const userId = req.params.id;

  if (role === 'admin' || role === 'leader') {
    return res.status(403).json({ error: 'Cannot assign admin or leader roles.' });
  }

  db.query('SELECT username, role as current_role FROM users WHERE id = ?', [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'User not found' });

    const { username, current_role } = results[0];

    if (current_role === 'admin' || current_role === 'leader') {
      return res.status(403).json({ error: 'Admin and Leader roles cannot be changed.' });
    }

    const isMemberRole = role === 'core-member' || username.toLowerCase().includes('member');
    
    let maxIdSql;
    if (isMemberRole) {
      maxIdSql = "SELECT MAX(CAST(member_id AS UNSIGNED)) AS maxId FROM users WHERE member_id >= 100 AND member_id < 200 AND id != ?";
    } else {
      maxIdSql = "SELECT MAX(CAST(member_id AS UNSIGNED)) AS maxId FROM users WHERE ((member_id > 0 AND member_id < 100) OR member_id >= 200) AND id != ?";
    }

    db.query(maxIdSql, [userId], (err, maxRes) => {
      if (err) return res.status(500).json({ error: err.message });
      
      let nextId;
      if (isMemberRole) {
        nextId = maxRes[0].maxId ? maxRes[0].maxId + 1 : 100;
      } else {
        const currentMax = maxRes[0].maxId || 0;
        nextId = currentMax >= 200 ? currentMax + 1 : (currentMax >= 99 ? 200 : currentMax + 1);
        if (nextId === 0) nextId = 1;
      }

      db.query('UPDATE users SET role = ?, member_id = ? WHERE id = ?', [role, String(nextId), userId], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        
        const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'role', 'Role Updated', ?)`;
        db.query(notifSql, [username, `Your role has been changed to ${role.toUpperCase()}`]);
        
        res.json({ success: true });
      });
    });
  });
});

app.get('/api/tasks', (req, res) => {
  db.query('SELECT * FROM tasks ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/tasks', (req, res) => {
  const { title, description, assigned_to, due_date, status, priority } = req.body;
  const sql = 'INSERT INTO tasks (title, description, assigned_to, due_date, status, priority) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [title, description, assigned_to || null, due_date, status || 'pending', priority || 'Medium'], (err, result) => {
    if (err) {
      console.error("Task Insert Error:", err);
      return res.status(500).json({ error: err.message });
    }
    if (assigned_to) {
      const notifSql = `INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, 'task', 'New Task Assigned', ?, '/tasks')`;
      db.query(notifSql, [assigned_to, `You have been assigned a new task: ${title}`]);
    }
    res.json({ success: true, id: result.insertId });
  });
});

app.patch('/api/tasks/:id', (req, res) => {
  const { title, description, priority, status, due_date, assigned_to, requesting_user, requesting_role } = req.body;
  db.query('SELECT assigned_to FROM tasks WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Task not found' });

    const taskOwner = results[0].assigned_to;

    if (requesting_role?.toLowerCase() !== 'admin') {
      if (requesting_user && taskOwner && requesting_user.toLowerCase() !== taskOwner.toLowerCase()) {
        return res.status(403).json({ error: 'Access Denied: You can only update your own tasks.' });
      }
    }

    const sql = `
      UPDATE tasks
         SET title = ?, description = ?, priority = ?, status = ?,
             due_date = ?, assigned_to = ?
       WHERE id = ?`;

    db.query(
      sql,
      [title, description, priority, status, due_date || null, assigned_to || null, req.params.id],
      (err, result) => {
        if (err) {
          console.error('Task Update Error:', err);
          return res.status(500).json({ error: err.message });
        }
        res.json({ success: true });
      }
    );
  });
});

app.delete('/api/tasks/:id', (req, res) => {
  db.query('DELETE FROM tasks WHERE id = ?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.get('/api/notifications/:userId', (req, res) => {
  const { userId } = req.params;
  const sql = `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`;
  db.query(sql, [userId], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    const formatted = results.map(n => ({
      id: n.id, user_id: n.user_id, type: n.type, title: n.title, message: n.message, link: n.link, isRead: n.is_read === 1, createdAt: n.created_at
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

app.get('/api/admin/stats', (req, res) => {
  const stats = {};
  db.query('SELECT COUNT(*) AS c FROM users WHERE role != "guest"', (err, r1) => {
    if (!err) stats.members = r1[0].c;
    db.query('SELECT COUNT(*) AS c FROM events', (err, r2) => {
      if (!err) stats.events = r2[0].c;
      db.query('SELECT COUNT(*) AS c FROM tasks', (err, r3) => {
        if (!err) stats.tasks = r3[0].c;
        db.query('SELECT COUNT(*) AS c FROM event_participants WHERE attendance_status = "pending"', (err, r4) => {
          if (!err) stats.pending_attendance = r4[0].c;
          db.query('SELECT COUNT(*) AS c FROM events WHERE status = "upcoming"', (err, r5) => {
            if (!err) stats.upcoming_events = r5[0].c;
            res.json(stats);
          });
        });
      });
    });
  });
});

app.get('/api/admin/pending-attendance', (req, res) => {
  const sql = `
    SELECT ep.event_id, ep.user_id, ep.attendance_status, e.title AS event_title, e.date AS event_date, e.venue AS event_venue, e.category AS event_category, u.username AS member_name, u.email AS member_email, u.role AS member_role
    FROM event_participants ep
    JOIN events e ON e.id = ep.event_id
    JOIN users u ON u.id = ep.user_id
    WHERE ep.attendance_status = 'pending'
    ORDER BY e.date DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/admin/tasks', (req, res) => {
  const sql = `SELECT t.* FROM tasks t ORDER BY t.created_at DESC`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/admin/ongoing-events', (req, res) => {
  const sql = `SELECT id, title, date, venue, category, participants, capacity, status FROM events WHERE status = 'ongoing'`;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.post('/api/admin/workflow', (req, res) => {
  const { leader_id, type, message, deadline } = req.body;
  if (!leader_id || !message || !deadline) return res.status(400).json({ error: 'Leader, message and deadline are required' });

  db.query('SELECT username FROM users WHERE id = ?', [leader_id], (err, userRes) => {
    if (err) return res.status(500).json({ error: err.message });
    const uname = userRes.length > 0 ? userRes[0].username : 'leader';
    const title = `${type} Request`;
    const description = `Admin request: ${message}`;
    const sql = `INSERT INTO tasks (title, description, assigned_to, due_date, status, priority, created_by) VALUES (?, ?, ?, ?, 'Pending', 'High', 'admin')`;
    
    db.query(sql, [title, description, uname, deadline], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      const notifSql = `INSERT INTO notifications (user_id, type, title, message, link) VALUES (?, 'task', 'New Admin Request', ?, '/tasks')`;
      db.query(notifSql, [uname, `Admin has requested: ${title}. Due by ${deadline}.`]);
      res.json({ success: true, id: result.insertId });
    });
  });
});

app.get('/api/admin/logs', (req, res) => {
  db.query('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 50', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

app.get('/api/events', (req, res) => {
  const sql = `
    SELECT e.id, e.title, DATE_FORMAT(e.date, '%Y-%m-%d') AS date, e.time, e.venue, e.description, e.status, e.category, e.capacity,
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
    SELECT e.id, e.title, DATE_FORMAT(e.date, '%Y-%m-%d') AS date, e.time, e.venue, e.description, e.status, e.category, e.capacity,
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

app.post('/api/events', (req, res) => {
  const { title, date, time, venue, description, status, category, capacity, created_by } = req.body;
  const creatorId = created_by || 1; 
  
  const sql = 'INSERT INTO events (title, date, time, venue, description, status, category, capacity, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
  db.query(sql, [title, date, time, venue, description, status, category, capacity, creatorId], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    
    const newEventId = result.insertId;
    db.query('SELECT username FROM users WHERE role = "user"', (err, users) => {
      if (!err && users.length > 0) {
        const values = users.map(u => [u.username, 'event', 'New Event Created', `A new event "${title}" has been scheduled on ${date}. Register now!`, `/events`]);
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
  const {add_participant,remove_participant,status, mark_attendance } = req.body;
  if (status !== undefined) {
    db.query('UPDATE events SET status = ? WHERE id = ?', [status, id]);
  }

  if (add_participant) {
    const numericId = String(add_participant).split('_').pop(); 
    db.query('SELECT username FROM users WHERE id = ?', [numericId], (err, userResult) => {
      if (!err && userResult.length > 0) {
        const uname = userResult[0].username;
        db.query('INSERT IGNORE INTO event_participants (event_id, user_id, attendance_status) VALUES (?, ?, "registered")', [id, numericId], (err) => {
          if (err && err.sqlState === '45000') {
            console.log("Capacity block error:", err.sqlMessage);
          }
          const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'event', 'Event Registration', ?)`;
          db.query(notifSql, [uname, `User registered for event ID: ${id}`]);
        });
      }
      const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'event', 'Event Registration', ?)`;
      db.query(notifSql, [numericId, `You registered for event ID: ${id}`]);
    });
  }

  if (remove_participant) {
    const numericId = String(remove_participant).split('_').pop();
    db.query('DELETE FROM event_participants WHERE event_id = ? AND user_id = ?', [id, numericId]);
  }

  if (mark_attendance) {
    const numericId = String(mark_attendance).split('_').pop();
    db.query('UPDATE event_participants SET attendance_status = "pending" WHERE event_id = ? AND user_id = ?', [id, numericId]);
  }
  res.json({ success: true });
});

app.patch('/api/events/:id/approve-attendance', (req, res) => {
  const { id } = req.params;
  const { member_id } = req.body;
  if (!member_id) return res.status(400).json({ error: 'member_id required' });
  const numericId = String(member_id).split('_').pop(); 
  db.query('SELECT username FROM users WHERE id = ?', [numericId], (err, userResult) => {
    if (!err && userResult.length > 0) {
      const uname = userResult[0].username;
      db.query(`UPDATE event_participants SET attendance_status = 'attended' WHERE event_id = ? AND user_id = ?`, [id, numericId], (err) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        const notifSql = `INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'event', 'Attendance Approved', ?)`;
        db.query(notifSql, [uname, `Attendance approved for event ID: ${id}`]);
        res.json({ success: true });
      });
    }
  });
});

app.patch('/api/events/:id/reject-attendance', (req, res) => {
  const { id } = req.params;
  const { member_id } = req.body;
  if (!member_id) return res.status(400).json({ error: 'member_id required' });
  const numericId = String(member_id).split('_').pop();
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

// ===== PROFILE PAGE STATS (FIXED ACTIVITY SEPARATION) =====
app.get('/api/users/:id/profile-stats', async (req, res) => {
  const userId = req.params.id;
  const q = db.promise();
  const count = async (sql, params) => {
    try {
      const [rows] = await q.query(sql, params);
      return rows[0].c;
    } catch (e) { return 0; }
  };

  try {
    const [u] = await q.query('SELECT username, role, member_id, created_at FROM users WHERE id = ?', [userId]);
    if (u.length === 0) return res.status(404).json({ error: 'User not found' });
    
    const { username, role, member_id, created_at } = u[0];
    const eventUserId = (member_id !== null && member_id !== undefined && String(member_id) !== '') ? member_id : userId;
    const isStaff = ['admin', 'leader'].includes(String(role).toLowerCase());
    const result = { role, memberSince: created_at, activity: [] };

    if (isStaff) {
      result.eventsOrganized = await count('SELECT COUNT(*) AS c FROM events WHERE created_by = ?', [userId]);
      result.tasksCreated = await count("SELECT COUNT(*) AS c FROM tasks WHERE created_by = ? OR description LIKE '%Admin request:%'", [username]);
      
      const [act] = await q.query("SELECT id, title, DATE_FORMAT(date, '%Y-%m-%d') AS event_date, 'organized' AS kind FROM events WHERE created_by = ? ORDER BY date DESC LIMIT 20", [userId]);
      result.activity = act;
    } else {
      result.eventsJoined = await count("SELECT COUNT(*) AS c FROM event_participants WHERE user_id = ? AND attendance_status != 'rejected'", [eventUserId]);
      result.eventsAttended = await count("SELECT COUNT(*) AS c FROM event_participants WHERE user_id = ? AND attendance_status = 'attended'", [eventUserId]);
      result.tasksCompleted = await count("SELECT COUNT(*) AS c FROM tasks WHERE assigned_to = ? AND LOWER(status) = 'completed'", [username]);
      
      const [act] = await q.query(`
        SELECT e.id, e.title, DATE_FORMAT(e.date, '%Y-%m-%d') AS event_date, ep.attendance_status AS kind 
        FROM event_participants ep 
        JOIN events e ON e.id = ep.event_id 
        WHERE ep.user_id = ? 
        ORDER BY e.date DESC LIMIT 20
      `, [eventUserId]);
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
// ===== END PROFILE PAGE STATS =====

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Backend running on http://localhost:${PORT}`));