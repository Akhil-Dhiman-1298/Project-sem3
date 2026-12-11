
import { createContext, useEffect, useState } from "react";

export const AdminContext = createContext();

export function AdminProvider({ children }) {
  const [stats, setStats] = useState({});
  const [pendingAttendance, setPendingAttendance] = useState([]);
  const [events, setEvents] = useState([]);
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [ongoingEvents, setOngoingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/stats");
      if (res.ok) setStats(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchPendingAttendance = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/pending-attendance");
      if (res.ok) setPendingAttendance(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/events");
      if (res.ok) setEvents(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchMembers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/members");
      if (res.ok) setMembers(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchTasks = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/tasks");
      if (res.ok) setTasks(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchOngoingEvents = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/ongoing-events");
      if (res.ok) setOngoingEvents(await res.json());
    } catch (err) { console.error(err); }
  };

  const refreshAll = async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([
        fetchStats(),
        fetchPendingAttendance(),
        fetchEvents(),
        fetchMembers(),
        fetchTasks(),
        fetchOngoingEvents()
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
    const handleFocus = () => refreshAll();
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const approveAttendance = async (eventId, userId) => {
    const res = await fetch(`http://localhost:5000/api/events/${eventId}/approve-attendance`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ member_id: userId })
    });
    if (!res.ok) throw new Error("Approve failed");
    await refreshAll();
  };

  const rejectAttendance = async (eventId, userId) => {
    const res = await fetch(`http://localhost:5000/api/events/${eventId}/reject-attendance`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ member_id: userId })
    });
    if (!res.ok) throw new Error("Reject failed");
    await refreshAll();
  };

  return (
    <AdminContext.Provider value={{
      stats, pendingAttendance, events, members, tasks, ongoingEvents,
      loading, error, refreshAll, approveAttendance, rejectAttendance
    }}>
      {children}
    </AdminContext.Provider>
  );
}