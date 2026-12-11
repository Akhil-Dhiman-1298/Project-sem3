// import React, { useState, useEffect, useCallback } from "react";
// import "./EventDetailPage.css";
// import { useTheme } from './ThemeContext';
// import QRCode from 'react-qr-code';

// const fixEventStatus = (event) => {
//   if (!event) return 'upcoming';
//   if (event.status === 'cancelled' || event.status === 'completed') return event.status;
//   const now = new Date();
//   const [startStr, endStr] = (event.time || '').split(' - ');
//   if (!event.date || !startStr || !endStr) return event.status;
  
//   const start = new Date(`${event.date}T${startStr.trim()}:00`);
//   const end = new Date(`${event.date}T${endStr.trim()}:00`);
  
//   if (now >= start && now < end) return 'ongoing';
//   if (now >= end) return 'completed';
//   return 'upcoming';
// };

// const formatDate = (dateString) => {
//   if (!dateString) return '';
//   const d = new Date(dateString);
//   if (isNaN(d.getTime())) return dateString; 
//   const year = d.getFullYear();
//   const month = String(d.getMonth() + 1).padStart(2, '0');
//   const day = String(d.getDate()).padStart(2, '0');
//   return `${year}-${month}-${day}`;
// };

// function EventDetailPage({ eventId, onBack, role, currentMemberId, dispatch }) {
//   const { darkMode } = useTheme();
  
//   const [event, setEvent] = useState(null);
//   const [loading, setLoading] = useState(true);
  
//   const [showTicket, setShowTicket] = useState(false);
//   const [showNotifDropdown, setShowNotifDropdown] = useState(false);
//   const [showOtpModal, setShowOtpModal] = useState(false);
  
//   const [otpInput, setOtpInput] = useState('');
//   const [generatedOtp, setGeneratedOtp] = useState('');
//   const [otpError, setOtpError] = useState('');

//   const [isAlertVisible, setIsAlertVisible] = useState(false);
//   const [alertText, setAlertText] = useState('');
//   const [alertHeading, setAlertHeading] = useState('');

//   const fetchEventData = useCallback(async () => {
//     try {
//       const res = await fetch(`http://localhost:5000/api/events/${eventId}`);
//       if (res.ok) {
//         const data = await res.json();
//         setEvent(data);
//       }
//     } 
//     catch (err) {
//       console.error("Error fetching event:", err);
//     } 
//     finally {
//       setLoading(false);
//     }
//   }, [eventId]);

//   useEffect(() => {
//     fetchEventData();
//   }, [fetchEventData]);

//   if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Loading event details...</div>;

//   if (!event) {
//     return (
//       <div className="edp-wrap">
//         <button className="edp-back" onClick={onBack}>
//           <i className="fa-solid fa-arrow-left"></i> Back to Events
//         </button>
//         <div className="edp-notfound">
//           <h1>Event Not Found</h1>
//           <p>The event you are looking for does not exist or backend is down.</p>
//         </div>
//       </div>
//     );
//   }

//   const actualStatus = fixEventStatus(event);
//   const capacity = event.capacity || 50;
//   const participants = event.participants || 0;
//   const percentage = Math.round((participants / capacity) * 100);
//   const seatsLeft = capacity - participants;
  
//   const userId = (() => {
//     const mid = currentMemberId ?? sessionStorage.getItem('currentMemberId');
//     if (mid && role) return `${role}_${mid}`;
//     if (role) {
//       let sid = sessionStorage.getItem('__uid');
//       if (!sid) {
//         sid = String(Date.now());
//         sessionStorage.setItem('__uid', sid);
//       }
//       return `${role}_${sid}`;
//     }
//     return null;
//   })();

//   const attendedBy = event.attendedBy || [];
//   const pendingAttendance = event.pendingAttendance || [];
//   const rejectedBy = event.rejectedBy || [];
//   const participantNames = event.participantNames || [];

//   const isRegistered = userId ? (
//     participantNames.map(String).includes(String(userId)) || 
//     attendedBy.map(String).includes(String(userId)) || 
//     pendingAttendance.map(String).includes(String(userId))
//   ) : false;

//   const isUserAttended = userId ? attendedBy.map(String).includes(String(userId)) : false;
//   const isUserPending = userId ? pendingAttendance.map(String).includes(String(userId)) : false; 
//   const isUserRejected = userId ? rejectedBy.map(String).includes(String(userId)) : false;

//   const getStatusClass = (status) => status.toLowerCase().replace(/ /g, "-");

//   const formatName = (name) => {
//     if (name.startsWith("user_")) return `User ${name.slice(5)}`;
//     if (name.startsWith("core-member_")) return `Core Member ${name.slice(12)}`;
//     if (name.startsWith("admin")) return "Admin";
//     if (name.startsWith("leader")) return "Leader";
//     if (name.startsWith("user")) return `User ${name.replace("user", "")}`;
//     if (name.startsWith("member")) return `Member ${name.replace("member", "")}`;
//     return name;
//   };

//   const ticketUrl = `${window.location.origin}/events/${event.id}`;

//   const handleRegister = async () => {
//     if (actualStatus !== "upcoming") return;
//     if (participants >= capacity) return;
//     if (isRegistered) return;

//     try {
//       await fetch(`http://localhost:5000/api/events/${event.id}`, {
//         method: 'PATCH',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ add_participant: userId }) 
//       });
//       fetchEventData(); 
//     } catch (err) {
//       console.error(err);
//     }
//   };

//   const handleAttendanceAction = async (name, action) => {
//     try {
//       const endpoint = action === 'approve' 
//         ? `http://localhost:5000/api/events/${event.id}/approve-attendance`
//         : `http://localhost:5000/api/events/${event.id}/reject-attendance`;

//       await fetch(endpoint, {
//         method: 'PATCH',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ member_id: name })
//       });

//       fetchEventData(); 
//     } 
//     catch (err) {
//       console.error(err);
//     }
//   };

//   return (
//     <div className="edp-wrap">
//       <div className="edp-hero">
//         <div className="edp-hero-bg"></div>
//         <button className="edp-back" onClick={onBack}>
//           <i className="fa-solid fa-arrow-left"></i> Back
//         </button>
//         <div className="edp-hero-inner">
//           <div className="edp-hero-info">
//             <div className="edp-badges">
//               <span className="edp-badge-category">{event.category}</span>
//               <span className={`edp-badge-status ${getStatusClass(actualStatus)}`}>
//                 <span className="dot"></span>
//                 {actualStatus}
//               </span>
//             </div>
//             <h1>{event.title}</h1>
//             <p>{event.description}</p>
//           </div>
//         </div>
//       </div>

//       <div className="edp-stats">
//         <div className="edp-stat">
//           <div className="edp-stat-icon"><i className="fa-regular fa-calendar"></i></div>
//           <div><span>Date</span><strong>{formatDate(event.date)}</strong></div>
//         </div>
//         <div className="edp-stat">
//           <div className="edp-stat-icon"><i className="fa-regular fa-clock"></i></div>
//           <div><span>Time</span><strong>{event.time}</strong></div>
//         </div>
//         <div className="edp-stat">
//           <div className="edp-stat-icon"><i className="fa-solid fa-location-dot"></i></div>
//           <div><span>Venue</span><strong>{event.venue}</strong></div>
//         </div>
//         <div className="edp-stat">
//           <div className="edp-stat-icon"><i className="fa-solid fa-users"></i></div>
//           <div><span>Participants</span><strong>{participants} / {capacity}</strong></div>
//         </div>
//       </div>

//       <div className="edp-grid">
//         <div className="edp-main">
//           <div className="edp-card">
//             <div className="edp-card-head">
//               <div className="edp-accent"></div>
//               <h2>About This Event</h2>
//             </div>
//             <p className="edp-body-text">{event.description}</p>
//           </div>

//           <div className="edp-card">
//             <div className="edp-card-head">
//               <div className="edp-accent"></div>
//               <h2>Registration Progress</h2>
//             </div>
//             <div className="edp-capacity-top">
//               <div>
//                 <span className="edp-cap-label">Filled</span>
//                 <strong className="edp-cap-percent">{percentage}%</strong>
//               </div>
//               <div className="edp-cap-right">
//                 <span className="edp-cap-label">Seats Left</span>
//                 <strong className="edp-cap-seats">{seatsLeft}</strong>
//               </div>
//             </div>
//             <div className="edp-bar">
//               <div className="edp-bar-fill" style={{ width: `${percentage}%` }}></div>
//             </div>
//             <div className="edp-capacity-bottom">
//               <span>{participants} registered</span>
//               <span>{capacity} total capacity</span>
//             </div>
//           </div>

//           {actualStatus === "ongoing" && (
//             <div className="edp-card">
//               <div className="edp-card-head">
//                 <div className="edp-accent"></div>
//                 <h2>Attendance</h2>
//                 <span className="edp-attend-count">
//                   {attendedBy.length} / {participantNames.length} verified
//                 </span>
//               </div>

//               {role === "user" && isRegistered && (
//                 <div className="edp-user-attendance">
//                   {isUserAttended ? (
//                     <div className="edp-attendance-marked">
//                       <i className="fa-solid fa-circle-check"></i>
//                       <span>Your attendance is verified by Admin</span>
//                     </div>
//                   ) : isUserPending ? (
//                     <div className="edp-attendance-pending" style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309', padding: '16px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
//                       <i className="fa-solid fa-clock" style={{ fontSize: '20px' }}></i>
//                       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
//                         <strong style={{ fontSize: '14px' }}>Attendance Recorded</strong>
//                         <span style={{ fontSize: '13px', opacity: 0.8 }}>Pending verification from the organizer.</span>
//                       </div>
//                     </div>
//                   ) : isUserRejected ? (
//                     <div className="edp-attendance-rejected">
//                       <i className="fa-solid fa-circle-xmark"></i>
//                       <div>
//                         <span>Your request was rejected</span>
//                         <small>You can request again</small>
//                       </div>
//                       <button className="edp-btn edp-btn-primary" onClick={() => {}}>
//                         <i className="fa-solid fa-rotate-right"></i> Request Again
//                       </button>
//                     </div>
//                   ) : (
//                     <button 
//                       className="edp-btn edp-btn-primary" 
//                       onClick={() => {
//                         const code = Math.floor(1000 + Math.random() * 9000).toString();
//                         setGeneratedOtp(code);
//                         setShowNotifDropdown(true);
//                       }}
//                     >
//                       <i className="fa-solid fa-hand"></i> Mark Attendance
//                     </button>
//                   )}
//                 </div>
//               )}

//               {(role === "admin" || role === "leader") && (
//                 <>
//                   <div className="edp-verified-section">
//                     <div className="edp-verified-head">
//                       <h3><i className="fa-solid fa-users"></i> All Participants</h3>
//                       <span className="edp-verified-count">{participantNames.length}</span>
//                     </div>
//                     <div className="edp-attendance-list">
//                       {participantNames.length > 0 ? (
//                         participantNames.map((name) => {
//                           const present = attendedBy.map(String).includes(String(name));
//                           return (
//                             <div key={name} className={`edp-attend-row ${present ? "present" : ""}`}>
//                               <div className="edp-attend-user">
//                                 <div className="edp-attend-avatar">{formatName(name).charAt(0).toUpperCase()}</div>
//                                 <span>{formatName(name)}</span>
//                               </div>
//                               <button className={`edp-attend-toggle ${present ? "present" : ""}`}>
//                                 {present ? (<><i className="fa-solid fa-check"></i> Present</>) : (<><i className="fa-regular fa-circle"></i> Absent</>)}
//                               </button>
//                             </div>
//                           );
//                         })
//                       ) : (
//                         <p className="edp-attend-empty">No participants yet.</p>
//                       )}
//                     </div>
//                   </div>

//                   {pendingAttendance.length > 0 && (
//                     <div className="edp-pending-section">
//                       <div className="edp-pending-head">
//                         <h3><i className="fa-solid fa-bell"></i> Pending Approval Requests</h3>
//                         <span className="edp-pending-badge">{pendingAttendance.length}</span>
//                       </div>
//                       <div className="edp-attendance-list">
//                         {pendingAttendance.map((name) => (
//                           <div key={name} className="edp-attend-row pending">
//                             <div className="edp-attend-user">
//                               <div className="edp-attend-avatar">{formatName(name).charAt(0).toUpperCase()}</div>
//                               <span>{formatName(name)}</span>
//                             </div>
//                             <div className="edp-approval-actions">
//                               <button className="edp-approve-btn" onClick={() => handleAttendanceAction(name, 'approve')}>
//                                 <i className="fa-solid fa-check"></i> Approve
//                               </button>
//                               <button className="edp-reject-btn" onClick={() => handleAttendanceAction(name, 'reject')}>
//                                 <i className="fa-solid fa-xmark"></i> Reject
//                               </button>
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                     </div>
//                   )}
//                 </>
//               )}
//             </div>
//           )}
//         </div>

//         <div className="edp-side">
//           <div className="notif-bell-container">
//             <button 
//               className={`notif-bell-btn ${generatedOtp ? 'has-notif' : ''}`}
//               onClick={() => setShowNotifDropdown(!showNotifDropdown)}
//             >
//               <i className="fa-solid fa-bell"></i>
//               {generatedOtp && <span className="notif-dot"></span>}
//             </button>

//             {showNotifDropdown && (
//               <div className="notif-dropdown">
//                 <div className="notif-header">
//                   <h4>Notifications</h4>
//                   <button onClick={() => setShowNotifDropdown(false)}><i className="fa-solid fa-xmark"></i></button>
//                 </div>
                
//                 <div className="notif-body">
//                   {generatedOtp ? (
//                     <div className="notif-item">
//                       <div className="notif-icon">
//                         <i className="fa-solid fa-shield-halved"></i>
//                       </div>
//                       <div className="notif-text">
//                         <p>Attendance Verification Code is ready.</p>
//                         <div className="otp-display-box">
//                           <strong>{generatedOtp}</strong>
//                         </div>
//                         <button 
//                           className="notif-action-btn"
//                           onClick={() => {
//                             setShowNotifDropdown(false);
//                             setShowOtpModal(true);
//                           }}
//                         >
//                           Enter Code Now <i className="fa-solid fa-arrow-right"></i>
//                         </button>
//                       </div>
//                     </div>
//                   ) : (
//                     <p className="no-notif">No new notifications</p>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>

//           {role === "user" && (
//             <div className="edp-side-card">
//               <h3>Quick Actions</h3>
              
//               {isRegistered ? (
//                 <button className="edp-btn edp-btn-primary" onClick={() => setShowTicket(true)} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none' }}>
//                   <i className="fa-solid fa-ticket"></i> View Ticket
//                 </button>
//               ) : actualStatus === "upcoming" && participants < capacity ? (
//                 <button className="edp-btn edp-btn-primary" onClick={handleRegister}>
//                   <i className="fa-solid fa-user-plus"></i> Participate Now
//                 </button>
//               ) : actualStatus === "ongoing" ? (
//                 <button className="edp-btn edp-btn-primary" disabled>
//                   <i className="fa-solid fa-spinner"></i> Event In Progress
//                 </button>
//               ) : actualStatus === "completed" ? (
//                 <button className="edp-btn edp-btn-primary" disabled>
//                   <i className="fa-solid fa-circle-check"></i> Event Completed
//                 </button>
//               ) : actualStatus === "cancelled" ? (
//                 <button className="edp-btn edp-btn-primary" disabled>
//                   <i className="fa-solid fa-circle-xmark"></i> Event Cancelled
//                 </button>
//               ) : (
//                 <button className="edp-btn edp-btn-primary" disabled>
//                   <i className="fa-solid fa-ban"></i> Event Full
//                 </button>
//               )}
//               <button className="edp-btn edp-btn-ghost" onClick={onBack}>
//                 <i className="fa-solid fa-arrow-left"></i> Back to Events
//               </button>
//             </div>
//           )}

//           <div className="edp-side-card">
//             <h3>Event Details</h3>
//             <div className="edp-detail-row"><span>Category</span><strong>{event.category}</strong></div>
//             <div className="edp-detail-row"><span>Status</span><strong className={`edp-status-text ${getStatusClass(actualStatus)}`}>{actualStatus}</strong></div>
//             <div className="edp-detail-row"><span>Event ID</span><strong>EV-{String(event.id).padStart(3, "0")}</strong></div>
//           </div>
//         </div>
//       </div>

//       {showTicket && (
//         <div className="ticket-overlay" onClick={() => setShowTicket(false)}>
//           <div className="ticket-card" onClick={(e) => e.stopPropagation()}>
//             <div className="ticket-header">
//               <div className="ticket-logo">
//                 <i className="fa-solid fa-plane"></i> ClubPilot
//               </div>
//               <h2>{event.title}</h2>
//               <span className="ticket-status">{actualStatus.toUpperCase()}</span>
//             </div>
            
//             <div className="ticket-divider">
//               <div className="cutout left"></div>
//               <div className="dashed-line"></div>
//               <div className="cutout right"></div>
//             </div>
            
//             <div className="ticket-body">
//               <div className="ticket-info">
//                 <div className="info-group">
//                   <span className="info-label">Attendee Name</span>
//                   <span className="info-value">{userId ? formatName(userId) : 'Guest'}</span>
//                 </div>
//                 <div className="info-group">
//                   <span className="info-label">Date</span>
//                   <span className="info-value">{formatDate(event.date)}</span>
//                 </div>
//                 <div className="info-group">
//                   <span className="info-label">Time</span>
//                   <span className="info-value">{event.time}</span>
//                 </div>
//                 <div className="info-group">
//                   <span className="info-label">Venue</span>
//                   <span className="info-value">{event.venue}</span>
//                 </div>
//               </div>

//               <div className="ticket-qr-section">
//                 <div className="ticket-id-container">
//                   <span className="ticket-label">PASS ID</span>
//                   <span className="ticket-number">#EV-{String(event.id).padStart(3, '0')}-{userId ? userId.split('_')[1] : '00'}</span>
//                 </div>
                
//                 <div className="qr-frame">
//                   <QRCode 
//                     value={ticketUrl} 
//                     size={130} 
//                     bgColor="#ffffff"
//                     fgColor="#1e293b"
//                   />
//                 </div>
                
//                 <p className="scan-instruction">
//                   <i className="fa-solid fa-camera"></i> Scan to view event details
//                 </p>
//               </div>
//             </div>

//             <div className="ticket-footer">
//               <button className="ticket-close-btn" onClick={() => setShowTicket(false)}>
//                 Close Ticket
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {showOtpModal && (
//         <div className="ticket-overlay" onClick={() => setShowOtpModal(false)}>
//           <div className="ticket-card" style={{ maxWidth: '350px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            
//             <div className="ticket-header" style={{ background: '#1e293b' }}>
//               <h2 style={{ fontSize: '20px' }}>Verify Attendance</h2>
//               <p style={{ fontSize: '12px', marginTop: '5px', color: '#94a3b8' }}>Enter the code from notification</p>
//             </div>
            
//             <div className="ticket-body" style={{ padding: '30px 24px' }}>
//               <input 
//                 type="text" 
//                 maxLength={4}
//                 placeholder="----"
//                 value={otpInput}
//                 onChange={(e) => {
//                   setOtpInput(e.target.value.replace(/\D/g, ''));
//                   setOtpError('');
//                 }}
//                 style={{ 
//                   width: '100%', fontSize: '32px', textAlign: 'center', letterSpacing: '10px', 
//                   padding: '10px', borderRadius: '12px', border: '2px solid #e2e8f0', outline: 'none',
//                   fontWeight: 'bold', color: '#1e293b'
//                 }}
//               />
              
//               {otpError && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '10px', fontWeight: 'bold' }}>{otpError}</p>}

//               <button 
//                 className="ticket-close-btn" 
//                 style={{ marginTop: '20px', background: '#6366f1', color: 'white' }}
//                 onClick={async () => {
//                   if (otpInput === generatedOtp && generatedOtp !== '') {
//                     try {
//                       await fetch(`http://localhost:5000/api/events/${event.id}`, {
//                         method: 'PATCH',
//                         headers: { 'Content-Type': 'application/json' },
//                         body: JSON.stringify({ mark_attendance: userId }) 
//                       });
//                       setShowOtpModal(false);
//                       fetchEventData(); 
//                     } catch (err) {
//                       setOtpError("Failed to verify. Try again.");
//                     }
//                   } else {
//                     setOtpError("Invalid code. Please check the notification.");
//                   }
//                 }}
//               >
//                 Verify & Send Request
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//     </div>
//   );
// }

// export default EventDetailPage;

import React, { useState, useEffect, useCallback } from "react";
import "./EventDetailPage.css";
import { useTheme } from './ThemeContext';
import QRCode from 'react-qr-code';

const fixEventStatus = (event) => {
  if (!event) return 'upcoming';
  if (event.status === 'cancelled' || event.status === 'completed') return event.status;
  const now = new Date();
  const [startStr, endStr] = (event.time || '').split(' - ');
  if (!event.date || !startStr || !endStr) return event.status;
  
  const start = new Date(`${event.date}T${startStr.trim()}:00`);
  const end = new Date(`${event.date}T${endStr.trim()}:00`);
  
  if (now >= start && now < end) return 'ongoing';
  if (now >= end) return 'completed';
  return 'upcoming';
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString; 
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function EventDetailPage({ eventId, onBack, role, currentMemberId, dispatch }) {
  const { darkMode } = useTheme();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [showTicket, setShowTicket] = useState(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [otpError, setOtpError] = useState('');

  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [alertText, setAlertText] = useState('');
  const [alertHeading, setAlertHeading] = useState('');

  const fetchEventData = useCallback(async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/events/${eventId}`);
      if (res.ok) {
        const data = await res.json();
        setEvent(data);
      }
    } catch (err) {
      console.error("Error fetching event:", err);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchEventData();
  }, [fetchEventData]);

  if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Loading event details...</div>;

  if (!event) {
    return (
      <div className="edp-wrap">
        <button className="edp-back" onClick={onBack}>
          <i className="fa-solid fa-arrow-left"></i> Back to Events
        </button>
        <div className="edp-notfound">
          <h1>Event Not Found</h1>
          <p>The event you are looking for does not exist or backend is down.</p>
        </div>
      </div>
    );
  }

  const actualStatus = fixEventStatus(event);
  const capacity = event.capacity || 50;
  const participants = event.participants || 0;
  const percentage = Math.round((participants / capacity) * 100);
  const seatsLeft = capacity - participants;
  
  const userId = (() => {
    const mid = currentMemberId ?? sessionStorage.getItem('currentMemberId');
    if (mid && role) return `${role}_${mid}`;
    if (role) {
      let sid = sessionStorage.getItem('__uid');
      if (!sid) {
        sid = String(Date.now());
        sessionStorage.setItem('__uid', sid);
      }
      return `${role}_${sid}`;
    }
    return null;
  })();

  const attendedBy = event.attendedBy || [];
  const pendingAttendance = event.pendingAttendance || [];
  const rejectedBy = event.rejectedBy || [];
  const participantNames = event.participantNames || [];

  const isRegistered = userId ? (
    participantNames.map(String).includes(String(userId)) || 
    attendedBy.map(String).includes(String(userId)) || 
    pendingAttendance.map(String).includes(String(userId))
  ) : false;

  const isUserAttended = userId ? attendedBy.map(String).includes(String(userId)) : false;
  const isUserPending = userId ? pendingAttendance.map(String).includes(String(userId)) : false; 
  const isUserRejected = userId ? rejectedBy.map(String).includes(String(userId)) : false;

  const getStatusClass = (status) => status.toLowerCase().replace(/ /g, "-");

  const formatName = (name) => {
    if (name.startsWith("user_")) return `User ${name.slice(5)}`;
    if (name.startsWith("core-member_")) return `Core Member ${name.slice(12)}`;
    if (name.startsWith("admin")) return "Admin";
    if (name.startsWith("leader")) return "Leader";
    if (name.startsWith("user")) return `User ${name.replace("user", "")}`;
    if (name.startsWith("member")) return `Member ${name.replace("member", "")}`;
    return name;
  };

  const ticketUrl = `${window.location.origin}/events/${event.id}`;

  // 🔥 TRIGGER ERROR HANDLING for Register
  const handleRegister = async () => {
    if (actualStatus !== "upcoming") return;
    if (participants >= capacity) return;
    if (isRegistered) return;

    try {
      const res = await fetch(`http://localhost:5000/api/events/${event.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ add_participant: userId }) 
      });
      
      const data = await res.json();
      if (!res.ok) {
        setAlertHeading("Registration Failed");
        setAlertText(data.error || "Could not register. Event might be full.");
        setIsAlertVisible(true);
        return;
      }
      
      fetchEventData(); 
    } catch (err) {
      console.error(err);
      setAlertHeading("Error");
      setAlertText("Server error. Please try again.");
      setIsAlertVisible(true);
    }
  };

  const handleAttendanceAction = async (name, action) => {
    try {
      const endpoint = action === 'approve' 
        ? `http://localhost:5000/api/events/${event.id}/approve-attendance`
        : `http://localhost:5000/api/events/${event.id}/reject-attendance`;

      await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ member_id: name })
      });

      fetchEventData(); 
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="edp-wrap">
      <div className="edp-hero">
        <div className="edp-hero-bg"></div>
        <button className="edp-back" onClick={onBack}>
          <i className="fa-solid fa-arrow-left"></i> Back
        </button>
        <div className="edp-hero-inner">
          <div className="edp-hero-info">
            <div className="edp-badges">
              <span className="edp-badge-category">{event.category}</span>
              <span className={`edp-badge-status ${getStatusClass(actualStatus)}`}>
                <span className="dot"></span>
                {actualStatus}
              </span>
            </div>
            <h1>{event.title}</h1>
            <p>{event.description}</p>
          </div>
        </div>
      </div>

      <div className="edp-stats">
        <div className="edp-stat">
          <div className="edp-stat-icon"><i className="fa-regular fa-calendar"></i></div>
          <div><span>Date</span><strong>{formatDate(event.date)}</strong></div>
        </div>
        <div className="edp-stat">
          <div className="edp-stat-icon"><i className="fa-regular fa-clock"></i></div>
          <div><span>Time</span><strong>{event.time}</strong></div>
        </div>
        <div className="edp-stat">
          <div className="edp-stat-icon"><i className="fa-solid fa-location-dot"></i></div>
          <div><span>Venue</span><strong>{event.venue}</strong></div>
        </div>
        <div className="edp-stat">
          <div className="edp-stat-icon"><i className="fa-solid fa-users"></i></div>
          <div><span>Participants</span><strong>{participants} / {capacity}</strong></div>
        </div>
      </div>

      <div className="edp-grid">
        <div className="edp-main">
          <div className="edp-card">
            <div className="edp-card-head">
              <div className="edp-accent"></div>
              <h2>About This Event</h2>
            </div>
            <p className="edp-body-text">{event.description}</p>
          </div>

          <div className="edp-card">
            <div className="edp-card-head">
              <div className="edp-accent"></div>
              <h2>Registration Progress</h2>
            </div>
            <div className="edp-capacity-top">
              <div>
                <span className="edp-cap-label">Filled</span>
                <strong className="edp-cap-percent">{percentage}%</strong>
              </div>
              <div className="edp-cap-right">
                <span className="edp-cap-label">Seats Left</span>
                <strong className="edp-cap-seats">{seatsLeft}</strong>
              </div>
            </div>
            <div className="edp-bar">
              <div className="edp-bar-fill" style={{ width: `${percentage}%` }}></div>
            </div>
            <div className="edp-capacity-bottom">
              <span>{participants} registered</span>
              <span>{capacity} total capacity</span>
            </div>
          </div>

          {actualStatus === "ongoing" && (
            <div className="edp-card">
              <div className="edp-card-head">
                <div className="edp-accent"></div>
                <h2>Attendance</h2>
                <span className="edp-attend-count">
                  {attendedBy.length} / {participantNames.length} verified
                </span>
              </div>

              {role === "user" && isRegistered && (
                <div className="edp-user-attendance">
                  {isUserAttended ? (
                    <div className="edp-attendance-marked">
                      <i className="fa-solid fa-circle-check"></i>
                      <span>Your attendance is verified by Admin</span>
                    </div>
                  ) : isUserPending ? (
                    <div className="edp-attendance-pending" style={{ background: '#fffbeb', border: '1px solid #fde68a', color: '#b45309', padding: '16px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <i className="fa-solid fa-clock" style={{ fontSize: '20px' }}></i>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                        <strong style={{ fontSize: '14px' }}>Attendance Recorded</strong>
                        <span style={{ fontSize: '13px', opacity: 0.8 }}>Pending verification from the organizer.</span>
                      </div>
                    </div>
                  ) : isUserRejected ? (
                    <div className="edp-attendance-rejected">
                      <i className="fa-solid fa-circle-xmark"></i>
                      <div>
                        <span>Your request was rejected</span>
                        <small>You can request again</small>
                      </div>
                      <button className="edp-btn edp-btn-primary" onClick={() => {}}>
                        <i className="fa-solid fa-rotate-right"></i> Request Again
                      </button>
                    </div>
                  ) : (
                    <button 
                      className="edp-btn edp-btn-primary" 
                      onClick={() => {
                        const code = Math.floor(1000 + Math.random() * 9000).toString();
                        setGeneratedOtp(code);
                        setShowNotifDropdown(true);
                      }}
                    >
                      <i className="fa-solid fa-hand"></i> Mark Attendance
                    </button>
                  )}
                </div>
              )}

              {(role === "admin" || role === "leader") && (
                <>
                  <div className="edp-verified-section">
                    <div className="edp-verified-head">
                      <h3><i className="fa-solid fa-users"></i> All Participants</h3>
                      <span className="edp-verified-count">{participantNames.length}</span>
                    </div>
                    <div className="edp-attendance-list">
                      {participantNames.length > 0 ? (
                        participantNames.map((name) => {
                          const present = attendedBy.map(String).includes(String(name));
                          return (
                            <div key={name} className={`edp-attend-row ${present ? "present" : ""}`}>
                              <div className="edp-attend-user">
                                <div className="edp-attend-avatar">{formatName(name).charAt(0).toUpperCase()}</div>
                                <span>{formatName(name)}</span>
                              </div>
                              <button className={`edp-attend-toggle ${present ? "present" : ""}`}>
                                {present ? (<><i className="fa-solid fa-check"></i> Present</>) : (<><i className="fa-regular fa-circle"></i> Absent</>)}
                              </button>
                            </div>
                          );
                        })
                      ) : (
                        <p className="edp-attend-empty">No participants yet.</p>
                      )}
                    </div>
                  </div>

                  {pendingAttendance.length > 0 && (
                    <div className="edp-pending-section">
                      <div className="edp-pending-head">
                        <h3><i className="fa-solid fa-bell"></i> Pending Approval Requests</h3>
                        <span className="edp-pending-badge">{pendingAttendance.length}</span>
                      </div>
                      <div className="edp-attendance-list">
                        {pendingAttendance.map((name) => (
                          <div key={name} className="edp-attend-row pending">
                            <div className="edp-attend-user">
                              <div className="edp-attend-avatar">{formatName(name).charAt(0).toUpperCase()}</div>
                              <span>{formatName(name)}</span>
                            </div>
                            <div className="edp-approval-actions">
                              <button className="edp-approve-btn" onClick={() => handleAttendanceAction(name, 'approve')}>
                                <i className="fa-solid fa-check"></i> Approve
                              </button>
                              <button className="edp-reject-btn" onClick={() => handleAttendanceAction(name, 'reject')}>
                                <i className="fa-solid fa-xmark"></i> Reject
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>

        <div className="edp-side">
          <div className="notif-bell-container">
            <button 
              className={`notif-bell-btn ${generatedOtp ? 'has-notif' : ''}`}
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            >
              <i className="fa-solid fa-bell"></i>
              {generatedOtp && <span className="notif-dot"></span>}
            </button>

            {showNotifDropdown && (
              <div className="notif-dropdown">
                <div className="notif-header">
                  <h4>Notifications</h4>
                  <button onClick={() => setShowNotifDropdown(false)}><i className="fa-solid fa-xmark"></i></button>
                </div>
                
                <div className="notif-body">
                  {generatedOtp ? (
                    <div className="notif-item">
                      <div className="notif-icon">
                        <i className="fa-solid fa-shield-halved"></i>
                      </div>
                      <div className="notif-text">
                        <p>Attendance Verification Code is ready.</p>
                        <div className="otp-display-box">
                          <strong>{generatedOtp}</strong>
                        </div>
                        <button 
                          className="notif-action-btn"
                          onClick={() => {
                            setShowNotifDropdown(false);
                            setShowOtpModal(true);
                          }}
                        >
                          Enter Code Now <i className="fa-solid fa-arrow-right"></i>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="no-notif">No new notifications</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {role === "user" && (
            <div className="edp-side-card">
              <h3>Quick Actions</h3>
              
              {isRegistered ? (
                <button className="edp-btn edp-btn-primary" onClick={() => setShowTicket(true)} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none' }}>
                  <i className="fa-solid fa-ticket"></i> View Ticket
                </button>
              ) : actualStatus === "upcoming" && participants < capacity ? (
                <button className="edp-btn edp-btn-primary" onClick={handleRegister}>
                  <i className="fa-solid fa-user-plus"></i> Participate Now
                </button>
              ) : actualStatus === "ongoing" ? (
                <button className="edp-btn edp-btn-primary" disabled>
                  <i className="fa-solid fa-spinner"></i> Event In Progress
                </button>
              ) : actualStatus === "completed" ? (
                <button className="edp-btn edp-btn-primary" disabled>
                  <i className="fa-solid fa-circle-check"></i> Event Completed
                </button>
              ) : actualStatus === "cancelled" ? (
                <button className="edp-btn edp-btn-primary" disabled>
                  <i className="fa-solid fa-circle-xmark"></i> Event Cancelled
                </button>
              ) : (
                <button className="edp-btn edp-btn-primary" disabled>
                  <i className="fa-solid fa-ban"></i> Event Full
                </button>
              )}
              <button className="edp-btn edp-btn-ghost" onClick={onBack}>
                <i className="fa-solid fa-arrow-left"></i> Back to Events
              </button>
            </div>
          )}

          <div className="edp-side-card">
            <h3>Event Details</h3>
            <div className="edp-detail-row"><span>Category</span><strong>{event.category}</strong></div>
            <div className="edp-detail-row"><span>Status</span><strong className={`edp-status-text ${getStatusClass(actualStatus)}`}>{actualStatus}</strong></div>
            <div className="edp-detail-row"><span>Event ID</span><strong>EV-{String(event.id).padStart(3, "0")}</strong></div>
          </div>
        </div>
      </div>

      {showTicket && (
        <div className="ticket-overlay" onClick={() => setShowTicket(false)}>
          <div className="ticket-card" onClick={(e) => e.stopPropagation()}>
            <div className="ticket-header">
              <div className="ticket-logo">
                <i className="fa-solid fa-plane"></i> ClubPilot
              </div>
              <h2>{event.title}</h2>
              <span className="ticket-status">{actualStatus.toUpperCase()}</span>
            </div>
            
            <div className="ticket-divider">
              <div className="cutout left"></div>
              <div className="dashed-line"></div>
              <div className="cutout right"></div>
            </div>
            
            <div className="ticket-body">
              <div className="ticket-info">
                <div className="info-group">
                  <span className="info-label">Attendee Name</span>
                  <span className="info-value">{userId ? formatName(userId) : 'Guest'}</span>
                </div>
                <div className="info-group">
                  <span className="info-label">Date</span>
                  <span className="info-value">{formatDate(event.date)}</span>
                </div>
                <div className="info-group">
                  <span className="info-label">Time</span>
                  <span className="info-value">{event.time}</span>
                </div>
                <div className="info-group">
                  <span className="info-label">Venue</span>
                  <span className="info-value">{event.venue}</span>
                </div>
              </div>

              <div className="ticket-qr-section">
                <div className="ticket-id-container">
                  <span className="ticket-label">PASS ID</span>
                  <span className="ticket-number">#EV-{String(event.id).padStart(3, '0')}-{userId ? userId.split('_')[1] : '00'}</span>
                </div>
                
                <div className="qr-frame">
                  <QRCode 
                    value={ticketUrl} 
                    size={130} 
                    bgColor="#ffffff"
                    fgColor="#1e293b"
                  />
                </div>
                
                <p className="scan-instruction">
                  <i className="fa-solid fa-camera"></i> Scan to view event details
                </p>
              </div>
            </div>

            <div className="ticket-footer">
              <button className="ticket-close-btn" onClick={() => setShowTicket(false)}>
                Close Ticket
              </button>
            </div>
          </div>
        </div>
      )}

      {showOtpModal && (
        <div className="ticket-overlay" onClick={() => setShowOtpModal(false)}>
          <div className="ticket-card" style={{ maxWidth: '350px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            
            <div className="ticket-header" style={{ background: '#1e293b' }}>
              <h2 style={{ fontSize: '20px' }}>Verify Attendance</h2>
              <p style={{ fontSize: '12px', marginTop: '5px', color: '#94a3b8' }}>Enter the code from notification</p>
            </div>
            
            <div className="ticket-body" style={{ padding: '30px 24px' }}>
              <input 
                type="text" 
                maxLength={4}
                placeholder="----"
                value={otpInput}
                onChange={(e) => {
                  setOtpInput(e.target.value.replace(/\D/g, ''));
                  setOtpError('');
                }}
                style={{ 
                  width: '100%', fontSize: '32px', textAlign: 'center', letterSpacing: '10px', 
                  padding: '10px', borderRadius: '12px', border: '2px solid #e2e8f0', outline: 'none',
                  fontWeight: 'bold', color: '#1e293b'
                }}
              />
              
              {otpError && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '10px', fontWeight: 'bold' }}>{otpError}</p>}

              <button 
                className="ticket-close-btn" 
                style={{ marginTop: '20px', background: '#6366f1', color: 'white' }}
                onClick={async () => {
                  if (otpInput === generatedOtp && generatedOtp !== '') {
                    try {
                      await fetch(`http://localhost:5000/api/events/${event.id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ mark_attendance: userId }) 
                      });
                      setShowOtpModal(false);
                      fetchEventData(); 
                    } catch (err) {
                      setOtpError("Failed to verify. Try again.");
                    }
                  } else {
                    setOtpError("Invalid code. Please check the notification.");
                  }
                }}
              >
                Verify & Send Request
              </button>
            </div>
          </div>
        </div>
      )}

      {isAlertVisible && (
        <div className="confirm-overlay" onClick={() => setIsAlertVisible(false)}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>{alertHeading}</h3>
            <p>{alertText}</p>
            <div className="confirm-actions">
              <button className="btn-confirm-yes" onClick={() => setIsAlertVisible(false)}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default EventDetailPage;