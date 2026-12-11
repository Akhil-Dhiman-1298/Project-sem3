// import React, { useContext, useMemo, useState } from "react";
// import { AdminContext } from "./AdminContext";
// import "./AdminDashboard.css";

// function AdminWorkflow() {
//   const context = useContext(AdminContext) || {};
//   const submissions = context.submissions || [];

//   const [requestType, setRequestType] = useState("Event Proposal");
//   const [message, setMessage] = useState("");
//   const [deadline, setDeadline] = useState("");
//   const [recentRequests, setRecentRequests] = useState([]);
//   const [feedback, setFeedback] = useState("");
//   const [sending, setSending] = useState(false);

//   const requestTypes = [
//     "Event Proposal",
//     "Budget Submission",
//     "Permission Letter",
//     "Post Event Report",
//     "Expense Claim",
//     "Other",
//   ];

//   const requestTitles = {
//     "Event Proposal": "Request for Event Proposal",
//     "Budget Submission": "Request for Budget Submission",
//     "Permission Letter": "Request for Permission Letter",
//     "Post Event Report": "Request for Post Event Report",
//     "Expense Claim": "Request for Expense Claim",
//     Other: "Request for Other Submission",
//   };

//   const allRequests = useMemo(() => {
//     const existing = submissions.map((item, index) => ({
//       id: item.id ?? `submission-${index}`,
//       title: item.title || item.name || item.type || "Submission",
//       type: item.type || "Other",
//       date: item.submittedOn || item.submittedAt || item.date || "",
//       status: item.status || "Pending",
//       message: item.description || item.message || "",
//       deadline: item.deadline || "",
//     }));

//     return [...recentRequests, ...existing].sort((a, b) => {
//       const dateA = a.sentAt || a.date || "";
//       const dateB = b.sentAt || b.date || "";
//       return String(dateB).localeCompare(String(dateA));
//     });
//   }, [submissions, recentRequests]);

//   const formatDate = (value) => {
//     if (!value) return "Date not set";
//     const parsed = new Date(value);
//     if (Number.isNaN(parsed.getTime())) return String(value);
//     return parsed.toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const getRequestStatus = (request) => {
//     const status = String(request.status || "Pending").toLowerCase();
//     if (status.includes("approv")) return "Approved";
//     if (status.includes("reject")) return "Rejected";
//     if (status.includes("track") || status.includes("progress")) return "On Track";
//     if (request.deadline) {
//       const due = new Date(`${request.deadline}T23:59:59`);
//       if (!Number.isNaN(due.getTime()) && due < new Date()) return "Overdue";
//     }
//     return "Pending";
//   };

//   const getStatusColors = (status) => {
//     switch (status) {
//       case "Approved":
//       case "On Track":
//         return { color: "#16703b", background: "#e1f8e9" };
//       case "Rejected":
//       case "Overdue":
//         return { color: "#b42318", background: "#feeceb" };
//       default:
//         return { color: "#a15c00", background: "#fff3d6" };
//     }
//   };

//   const handleSendRequest = async (event) => {
//     event.preventDefault();

//     if (!message.trim()) {
//       setFeedback("Please enter a message for the leader.");
//       return;
//     }
//     if (!deadline) {
//       setFeedback("Please select a deadline.");
//       return;
//     }

//     setSending(true);
//     setFeedback("");

//     try {
//       // Send to backend to save as a Task for the leader
//       // Note: We are using leader_id = 2 as a placeholder since there is no leader selection in this UI.
//       // If you want to send to a specific leader, you will need to add a dropdown.
//       const res = await fetch("http://localhost:5000/api/admin/workflow", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           leader_id: 2, // <--- Hardcoded for now (assuming ID 2 is the leader)
//           type: requestType,
//           message: message.trim(),
//           deadline: deadline,
//         }),
//       });

//       if (!res.ok) throw new Error("Failed to send request");

//       const newRequest = {
//         id: `request-${Date.now()}`,
//         title: requestTitles[requestType],
//         type: requestType,
//         message: message.trim(),
//         deadline,
//         sentAt: new Date().toISOString(),
//         date: new Date().toISOString(),
//         status: "Pending",
//       };

//       setRecentRequests((previous) => [newRequest, ...previous]);
//       setMessage("");
//       setFeedback("Request added to Recent Requests.");
//     } catch (err) {
//       setFeedback("Error: " + err.message);
//     } finally {
//       setSending(false);
//     }
//   };

//   const styles = {
//     page: { width: "100%", minWidth: 0, color: "#201744", fontSize: 14 },
//     heading: { margin: "0 0 6px", color: "#5b3df6", fontSize: 30, fontWeight: 800, lineHeight: 1.3, letterSpacing: "-0.5px" },
//     subtitle: { margin: 0, color: "#748096", fontSize: 15, lineHeight: 1.6 },
//     panel: { background: "#fff", border: "1px solid #e8e2f7", borderRadius: 14, boxShadow: "0 3px 12px rgba(43,25,94,.035)", overflow: "hidden", boxSizing: "border-box" },
//     fieldLabel: { display: "block", marginBottom: 8, color: "#51476d", fontSize: 13, fontWeight: 700 },
//     field: { boxSizing: "border-box", width: "100%", padding: "12px 13px", border: "1px solid #e2deed", borderRadius: 9, background: "#fff", color: "#30264c", fontFamily: "inherit", fontSize: 14, outlineColor: "#8b72ff" },
//   };

//   return (
//     <div className="admin-workflow-page" style={styles.page}>
//       <header style={{ textAlign: "left", marginBottom: 24 }}>
//         <h1 style={styles.heading}>Request Submission</h1>
//         <p style={styles.subtitle}>Send requests to the leader and set deadlines for required submissions.</p>
//       </header>

//       <div className="admin-workflow-layout">
        
//         {/* TOP LEFT: Request Type */}
//         <section className="workflow-types-card" style={{ ...styles.panel, padding: 10, gridArea: "types" }}>
//           <div style={{ padding: "10px 10px 14px", fontSize: 15, fontWeight: 800, color: "#30264c" }}>
//             Request Type
//           </div>
//           {requestTypes.map((type) => {
//             const active = requestType === type;
//             return (
//               <button key={type} type="button" onClick={() => { setRequestType(type); setFeedback(""); }} style={{
//                   display: "flex", alignItems: "center", gap: 10, width: "100%", marginBottom: 5, padding: "12px 10px",
//                   border: active ? "1px solid #d6caff" : "1px solid transparent", borderRadius: 9,
//                   color: active ? "#5b3df6" : "#626078", background: active ? "#f0eaff" : "#fff",
//                   textAlign: "left", fontFamily: "inherit", fontSize: 13, fontWeight: active ? 750 : 550, cursor: "pointer",
//               }}>
//                 <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
//                   <path d="M6 3.5h8l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20z" />
//                   <path d="M14 3.5V8h4M9 13h6M9 16.5h6" />
//                 </svg>
//                 {type}
//               </button>
//             );
//           })}
//         </section>

//         {/* TOP RIGHT: Recent Requests */}
//         <section className="workflow-recent-card" style={{ ...styles.panel, gridArea: "recent", minWidth: 0 }}>
//           <div style={{ padding: "20px 20px 15px", borderBottom: "1px solid #f0edf6" }}>
//             <h2 style={{ margin: 0, color: "#201744", fontSize: 18, fontWeight: 800 }}>Recent Requests</h2>
//             <p style={{ ...styles.subtitle, marginTop: 5, fontSize: 13 }}>Track your latest requests and deadlines.</p>
//           </div>

//           <div style={{ padding: "0 18px" }}>
//             {allRequests.length === 0 ? (
//               <div style={{ padding: "28px 5px", textAlign: "center" }}>
//                 <p style={{ margin: 0, color: "#51476d", fontSize: 14, fontWeight: 700 }}>No requests yet</p>
//                 <p style={{ margin: "6px 0 0", color: "#8b849e", fontSize: 12 }}>Requests will appear here after submission.</p>
//               </div>
//             ) : (
//               allRequests.slice(0, 8).map((request) => {
//                 const status = getRequestStatus(request);
//                 const statusColors = getStatusColors(status);
//                 return (
//                   <div key={request.id} style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "17px 0", borderBottom: "1px solid #f0edf6" }}>
//                     <div style={{ flex: 1, minWidth: 0 }}>
//                       <p style={{ margin: "1px 0 5px", color: "#30264c", fontSize: 13, fontWeight: 750, lineHeight: 1.5 }}>{request.title}</p>
//                       <p style={{ margin: 0, color: "#8b849e", fontSize: 12, lineHeight: 1.6 }}>Sent on {formatDate(request.sentAt || request.date)}</p>
//                       {request.deadline && <p style={{ margin: "4px 0 0", color: "#77718c", fontSize: 12 }}>Due {formatDate(request.deadline)}</p>}
//                     </div>
//                     <span style={{ flexShrink: 0, marginTop: 2, padding: "5px 8px", borderRadius: 7, color: statusColors.color, background: statusColors.background, fontSize: 11, fontWeight: 750, whiteSpace: "nowrap" }}>
//                       {status}
//                     </span>
//                   </div>
//                 );
//               })
//             )}
//           </div>
//         </section>

//         {/* BOTTOM: Form */}
//         <section className="workflow-form-card" style={{ ...styles.panel, padding: "28px", gridArea: "form", minWidth: 0 }}>
//           <h2 style={{ margin: "0 0 24px", color: "#201744", fontSize: 19, fontWeight: 800 }}>{requestTitles[requestType]}</h2>

//           <form onSubmit={handleSendRequest}>
//             <div style={{ marginBottom: 22 }}>
//               <label style={styles.fieldLabel}>Message to Leader</label>
//               <textarea rows={5} value={message} onChange={(event) => setMessage(event.target.value)} placeholder={`Please submit the required ${requestType.toLowerCase()}...`} style={{ ...styles.field, resize: "vertical", lineHeight: 1.7, minHeight: 130 }} />
//             </div>

//             <div style={{ marginBottom: 20 }}>
//               <label style={styles.fieldLabel}>Deadline</label>
//               <input type="date" min={new Date().toISOString().slice(0, 10)} value={deadline} onChange={(event) => setDeadline(event.target.value)} style={styles.field} />
//             </div>

//             {feedback && <p style={{ margin: "0 0 15px", color: feedback.includes("success") ? "#16703b" : "#b42318", fontSize: 13, lineHeight: 1.5 }}>{feedback}</p>}

//             <button type="submit" disabled={sending} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9, padding: "12px 18px", border: "none", borderRadius: 9, background: "#6844f5", color: "#fff", fontFamily: "inherit", fontSize: 14, fontWeight: 750, cursor: sending ? "not-allowed" : "pointer", boxShadow: "0 4px 10px rgba(104,68,245,.15)" }}>
//               {sending ? "Sending..." : "Send Request"}
//             </button>
//           </form>
//         </section>
//       </div>

//       <style>{`
//         .admin-workflow-layout {
//           display: grid;
//           grid-template-columns: minmax(220px, 0.7fr) minmax(0, 1.8fr);
//           grid-template-areas:
//             "types recent"
//             "form form";
//           gap: 20px;
//           align-items: stretch;
//           width: 100%;
//         }
//         @media (max-width: 680px) {
//           .admin-workflow-layout {
//             grid-template-columns: minmax(0, 1fr);
//             grid-template-areas: "types" "recent" "form";
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// export default AdminWorkflow;

import React, { useContext, useMemo, useState, useEffect } from "react";
import { AdminContext } from "./AdminContext";
import "./AdminDashboard.css";

function AdminWorkflow() {
  const context = useContext(AdminContext) || {};
  const submissions = context.submissions || [];
  const members = context.members || [];
  const refreshAll = context.refreshAll || (() => {});

  const [requestType, setRequestType] = useState("Event Proposal");
  const [message, setMessage] = useState("");
  const [deadline, setDeadline] = useState("");
  const [recentRequests, setRecentRequests] = useState([]);
  const [feedback, setFeedback] = useState("");
  const [sending, setSending] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [userStats, setUserStats] = useState({});

  useEffect(() => {
    const fetchAllStats = async () => {
      const statsMap = {};
      // Only fetch for users to save API calls
      const usersToFetch = members.filter(m => m.role.toLowerCase() === 'user');
      
      for (const user of usersToFetch) {
        try {
          const res = await fetch(`http://localhost:5000/api/users/${user.id}/profile-stats`);
          if (res.ok) {
            const data = await res.json();
            statsMap[user.id] = {
              participated: data.eventsJoined || 0,
              attended: data.eventsAttended || 0,
              tasks: data.tasksCompleted || 0
            };
          }
        } catch (err) {
          console.error("Failed to fetch stats for", user.username);
        }
      }
      setUserStats(statsMap);
    };

    if (members.length > 0) {
      fetchAllStats();
    }
  }, [members]);

  const requestTypes = ["Event Proposal", "Budget Submission", "Permission Letter", "Post Event Report", "Expense Claim", "Other"];

  const requestTitles = {
    "Event Proposal": "Request for Event Proposal",
    "Budget Submission": "Request for Budget Submission",
    "Permission Letter": "Request for Permission Letter",
    "Post Event Report": "Request for Post Event Report",
    "Expense Claim": "Request for Expense Claim",
    Other: "Request for Other Submission",
  };

  const allRequests = useMemo(() => {
    const existing = submissions.map((item, index) => ({
      id: item.id ?? `submission-${index}`,
      title: item.title || item.name || item.type || "Submission",
      type: item.type || "Other",
      date: item.submittedOn || item.submittedAt || item.date || "",
      status: item.status || "Pending",
      message: item.description || item.message || "",
      deadline: item.deadline || "",
    }));

    return [...recentRequests, ...existing].sort((a, b) => {
      const dateA = a.sentAt || a.date || "";
      const dateB = b.sentAt || b.date || "";
      return String(dateB).localeCompare(String(dateA));
    });
  }, [submissions, recentRequests]);

  const formatDate = (value) => {
    if (!value) return "Date not set";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  };

  const getRequestStatus = (request) => {
    const status = String(request.status || "Pending").toLowerCase();
    if (status.includes("approv")) return "Approved";
    if (status.includes("reject")) return "Rejected";
    if (status.includes("track") || status.includes("progress")) return "On Track";
    if (request.deadline) {
      const due = new Date(`${request.deadline}T23:59:59`);
      if (!Number.isNaN(due.getTime()) && due < new Date()) return "Overdue";
    }
    return "Pending";
  };

  const getStatusColors = (status) => {
    switch (status) {
      case "Approved": case "On Track": return { color: "#16703b", background: "#e1f8e9" };
      case "Rejected": case "Overdue": return { color: "#b42318", background: "#feeceb" };
      default: return { color: "#a15c00", background: "#fff3d6" };
    }
  };

  const handleSendRequest = async (event) => {
    event.preventDefault();
    if (!message.trim()) return setFeedback("Please enter a message for the leader.");
    if (!deadline) return setFeedback("Please select a deadline.");

    setSending(true);
    setFeedback("");

    try {
      const res = await fetch("http://localhost:5000/api/admin/workflow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ leader_id: 2, type: requestType, message: message.trim(), deadline }),
      });

      if (!res.ok) throw new Error("Failed to send request");

      const newRequest = {
        id: `request-${Date.now()}`, title: requestTitles[requestType], type: requestType,
        message: message.trim(), deadline, sentAt: new Date().toISOString(), date: new Date().toISOString(), status: "Pending",
      };

      setRecentRequests((previous) => [newRequest, ...previous]);
      setMessage("");
      setFeedback("Request added to Recent Requests.");
    } catch (err) {
      setFeedback("Error: " + err.message);
    } finally {
      setSending(false);
    }
  };

  const handleRoleChange = async (memberId, newRole) => {
    setUpdatingId(memberId);
    try {
      const res = await fetch(`http://localhost:5000/api/members/${memberId}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        if(refreshAll) await refreshAll();
      } else {
        alert("Failed to update role.");
      }
    } catch (err) {
      console.error(err);
      alert("Server error updating role.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredMembers = members.filter(m => {
    const roleLower = m.role.toLowerCase();
    const isNotLocked = roleLower !== 'admin' && roleLower !== 'leader';
    const matchesSearch = m.username.toLowerCase().includes(searchTerm.toLowerCase()) || roleLower.includes(searchTerm.toLowerCase());
    return isNotLocked && matchesSearch;
  });

  const styles = {
    page: { width: "100%", minWidth: 0, color: "#201744", fontSize: 14 },
    heading: { margin: "0 0 6px", color: "#5b3df6", fontSize: 30, fontWeight: 800, lineHeight: 1.3, letterSpacing: "-0.5px" },
    subtitle: { margin: 0, color: "#748096", fontSize: 15, lineHeight: 1.6 },
    panel: { background: "#fff", border: "1px solid #e8e2f7", borderRadius: 14, boxShadow: "0 3px 12px rgba(43,25,94,.035)", overflow: "hidden", boxSizing: "border-box" },
    fieldLabel: { display: "block", marginBottom: 8, color: "#51476d", fontSize: 13, fontWeight: 700 },
    field: { boxSizing: "border-box", width: "100%", padding: "12px 13px", border: "1px solid #e2deed", borderRadius: 9, background: "#fff", color: "#30264c", fontFamily: "inherit", fontSize: 14, outlineColor: "#8b72ff" },
  };

  return (
    <div className="admin-workflow-page" style={styles.page}>
      <header style={{ textAlign: "left", marginBottom: 24 }}>
        <h1 style={styles.heading}>Admin Management Hub</h1>
        <p style={styles.subtitle}>Send requests to leaders and manage club members.</p>
      </header>

      <div className="admin-workflow-layout">
        <section className="workflow-types-card" style={{ ...styles.panel, padding: 10, gridArea: "types" }}>
          <div style={{ padding: "10px 10px 14px", fontSize: 15, fontWeight: 800, color: "#30264c" }}>Request Type</div>
          {requestTypes.map((type) => {
            const active = requestType === type;
            return (
              <button key={type} type="button" onClick={() => { setRequestType(type); setFeedback(""); }} style={{
                  display: "flex", alignItems: "center", gap: 10, width: "100%", marginBottom: 5, padding: "12px 10px",
                  border: active ? "1px solid #d6caff" : "1px solid transparent", borderRadius: 9,
                  color: active ? "#5b3df6" : "#626078", background: active ? "#f0eaff" : "#fff",
                  textAlign: "left", fontFamily: "inherit", fontSize: 13, fontWeight: active ? 750 : 550, cursor: "pointer",
              }}>
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <path d="M6 3.5h8l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20z" />
                  <path d="M14 3.5V8h4M9 13h6M9 16.5h6" />
                </svg>
                {type}
              </button>
            );
          })}
        </section>

        <section className="workflow-recent-card" style={{ ...styles.panel, gridArea: "recent", minWidth: 0 }}>
          <div style={{ padding: "20px 20px 15px", borderBottom: "1px solid #f0edf6" }}>
            <h2 style={{ margin: 0, color: "#201744", fontSize: 18, fontWeight: 800 }}>Recent Requests</h2>
            <p style={{ ...styles.subtitle, marginTop: 5, fontSize: 13 }}>Track your latest requests and deadlines.</p>
          </div>
          <div style={{ padding: "0 18px", maxHeight: "300px", overflowY: "auto" }}>
            {allRequests.length === 0 ? (
              <div style={{ padding: "28px 5px", textAlign: "center" }}>
                <p style={{ margin: 0, color: "#51476d", fontSize: 14, fontWeight: 700 }}>No requests yet</p>
                <p style={{ margin: "6px 0 0", color: "#8b849e", fontSize: 12 }}>Requests will appear here after submission.</p>
              </div>
            ) : (
              allRequests.slice(0, 8).map((request) => {
                const status = getRequestStatus(request);
                const statusColors = getStatusColors(status);
                return (
                  <div key={request.id} style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "17px 0", borderBottom: "1px solid #f0edf6" }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: "1px 0 5px", color: "#30264c", fontSize: 13, fontWeight: 750, lineHeight: 1.5 }}>{request.title}</p>
                      <p style={{ margin: 0, color: "#8b849e", fontSize: 12, lineHeight: 1.6 }}>Sent on {formatDate(request.sentAt || request.date)}</p>
                      {request.deadline && <p style={{ margin: "4px 0 0", color: "#77718c", fontSize: 12 }}>Due {formatDate(request.deadline)}</p>}
                    </div>
                    <span style={{ flexShrink: 0, marginTop: 2, padding: "5px 8px", borderRadius: 7, color: statusColors.color, background: statusColors.background, fontSize: 11, fontWeight: 750, whiteSpace: "nowrap" }}>{status}</span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="workflow-form-card" style={{ ...styles.panel, padding: "28px", gridArea: "form", minWidth: 0 }}>
          <h2 style={{ margin: "0 0 24px", color: "#201744", fontSize: 19, fontWeight: 800 }}>{requestTitles[requestType]}</h2>
          <form onSubmit={handleSendRequest}>
            <div style={{ marginBottom: 22 }}>
              <label style={styles.fieldLabel}>Message to Leader</label>
              <textarea rows={5} value={message} onChange={(event) => setMessage(event.target.value)} placeholder={`Please submit the required ${requestType.toLowerCase()}...`} style={{ ...styles.field, resize: "vertical", lineHeight: 1.7, minHeight: 130 }} />
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={styles.fieldLabel}>Deadline</label>
              <input type="date" min={new Date().toISOString().slice(0, 10)} value={deadline} onChange={(event) => setDeadline(event.target.value)} style={styles.field} />
            </div>
            {feedback && <p style={{ margin: "0 0 15px", color: feedback.includes("success") ? "#16703b" : "#b42318", fontSize: 13, lineHeight: 1.5 }}>{feedback}</p>}
            <button type="submit" disabled={sending} style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9, padding: "12px 18px", border: "none", borderRadius: 9, background: "#6844f5", color: "#fff", fontFamily: "inherit", fontSize: 14, fontWeight: 750, cursor: sending ? "not-allowed" : "pointer", boxShadow: "0 4px 10px rgba(104,68,245,.15)" }}>
              {sending ? "Sending..." : "Send Request"}
            </button>
          </form>
        </section>
      </div>

      <section style={{ ...styles.panel, marginTop: 24 }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid #f0edf6", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, color: "#201744", fontSize: 18, fontWeight: 800 }}>Member Role Management</h2>
            <p style={{ ...styles.subtitle, marginTop: 5, fontSize: 13 }}>Use the stats below to decide who to promote.</p>
          </div>
          <input type="text" placeholder="Search members..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} style={{ ...styles.field, width: "250px", padding: "8px 12px" }} />
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="admin-table" style={{ width: "100%", minWidth: "700px" }}>
            <thead>
              <tr>
                <th>Member Info</th>
                <th>Engagement Stats (Users Only)</th>
                <th>Role Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member) => {
                const stats = userStats[member.id];
                const isUser = member.role.toLowerCase() === 'user';
                
                return (
                  <tr key={member.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#EDE9FE', color: '#5B3DF6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '15px' }}>
                          {member.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <strong style={{ display: 'block', fontSize: '14px' }}>{member.username}</strong>
                          <span style={{ fontSize: '12px', color: '#64748b' }}>Joined {new Date(member.created_at).toLocaleDateString("en-IN", { month: 'short', year: 'numeric' })}</span>
                        </div>
                      </div>
                    </td>

                    {/* Only render stats if the user is a standard user */}
                    <td>
                      {isUser && stats ? (
                        <div style={{ display: 'flex', gap: '12px' }}>
                          
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#F8FAFC', padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                            <i className="fa-regular fa-calendar" style={{ color: '#8B5CF6', fontSize: '13px' }}></i>
                            <span style={{ fontSize: '13px', color: '#334155' }}><strong>{stats.participated}</strong> Events</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#F8FAFC', padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                            <i className="fa-solid fa-check-circle" style={{ color: '#10B981', fontSize: '13px' }}></i>
                            <span style={{ fontSize: '13px', color: '#334155' }}><strong>{stats.attended}</strong> Attended</span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#F8FAFC', padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                            <i className="fa-solid fa-list-check" style={{ color: '#F59E0B', fontSize: '13px' }}></i>
                            <span style={{ fontSize: '13px', color: '#334155' }}><strong>{stats.tasks}</strong> Tasks</span>
                          </div>

                        </div>
                      ) : isUser && !stats ? (
                         <span style={{ fontSize: '13px', color: '#94a3b8' }}>Loading stats...</span>
                      ) : (
                         <span style={{ fontSize: '13px', color: '#94a3b8' }}>—</span>
                      )}
                    </td>

                    <td>
                      <select
                        value={member.role}
                        onChange={(e) => handleRoleChange(member.id, e.target.value)}
                        disabled={updatingId === member.id}
                        style={{
                          padding: '6px 12px', borderRadius: '8px', border: '1px solid #E2E8F0',
                          fontSize: '13px', fontWeight: '600', cursor: 'pointer',
                          background: member.role === 'core-member' ? '#F3E8FF' : '#fff', 
                          color: member.role === 'core-member' ? '#5B3DF6' : '#0F172A', 
                          outline: 'none'
                        }}
                      >
                        <option value="user">User</option>
                        <option value="core-member">Core Member</option>
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <style>{`
        .admin-workflow-layout {
          display: grid;
          grid-template-columns: minmax(220px, 0.7fr) minmax(0, 1.8fr);
          grid-template-areas:
            "types recent"
            "form form";
          gap: 20px;
          align-items: stretch;
          width: 100%;
        }
        @media (max-width: 680px) {
          .admin-workflow-layout {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas: "types" "recent" "form";
          }
        }
      `}</style>
    </div>
  );
}

export default AdminWorkflow;