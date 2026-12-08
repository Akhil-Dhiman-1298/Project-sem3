// // import React, { useEffect, useLayoutEffect, useReducer, useState } from 'react';
// // import { useNavigate, useLocation } from 'react-router-dom';
// // import AOS from 'aos';
// // import 'aos/dist/aos.css';
// // import './clubpilot.css';
// // import AdminDashboard from './Admin/AdminDashboard';
// // import { AdminProvider } from './Admin/AdminContext';
// // import ProfilePage from './ProfilePage';
// // import Sidebar from './Sidebar';
// // import Topbar from './Topbar';
// // import Hero from './Hero';
// // import Features from './Features';
// // import Steps from './Steps';
// // import About from './About';
// // import BottomCTA from './BottomCTA';
// // import Footer from './Footer';
// // import EventPage from './EventPage';
// // import EventSidebar from './EventSidebar';
// // import EventDetailPage from './EventDetailPage';
// // import LoginPage from './LoginPage';
// // import GuestSidebar from './GuestSidebar';
// // import SignUpPage from './SignUpPage';
// // import TaskPage from './TaskPage';
// // import TaskSidebar from './TaskSidebar';
// // import MembersDashboard from './Members/pages/MembersDashboard';
// // import MemberSidebar from './MemberSidebar';
// // import './Members/Members.css';
// // import MemberPage from './MemberPage';
// // import { initialTasks } from './Members/data/taskData';
// // import Analytics from './Analytics';
// // import { useTheme } from './ThemeContext'; 
// // import { eventsReducer, initialEventsState } from './eventsReducer';

// // const PROTECTED_PATHS = ['/events', '/tasks', '/members', '/analytics', '/profile', '/member/dashboard', '/member/club', '/member/tasks', '/member/events', '/admin'];
// // const isProtectedPath = (p) => /^\/events\/\d+$/.test(p) || PROTECTED_PATHS.includes(p);

// // function App() {
// //   const navigate = useNavigate();
// //   const location = useLocation();
// //   const path = location.pathname;
// //   const { darkMode } = useTheme();

// //   const [role, setRole] = useState(() => sessionStorage.getItem('userRole') || null);
// //   const [currentMemberId, setCurrentMemberId] = useState(() => sessionStorage.getItem('currentMemberId') || null);
// //   const [logoutModal, setLogoutModal] = useState(false);

// //   const [tasks, setTasks] = useState(() => {
// //     const saved = localStorage.getItem('tasks');
// //     return saved ? JSON.parse(saved) : initialTasks;
// //   });
  
// //   useEffect(() => {
// //     localStorage.setItem('tasks', JSON.stringify(tasks));
// //   }, [tasks]);

// //   const [events, dispatch] = useReducer(eventsReducer, initialEventsState);

// //   const fetchEvents = async () => {
// //     try {
// //       const res = await fetch('http://localhost:5000/api/events');
// //       if (!res.ok) throw new Error("Failed to fetch");
// //       const data = await res.json();
// //       if (Array.isArray(data)) dispatch({ type: 'SET_EVENTS', payload: data });
// //     } catch (err) {
// //       console.error("🔥 FETCH ERROR:", err.message);
// //     }
// //   };

// //   useEffect(() => {
// //     fetchEvents();
// //     window.addEventListener('focus', fetchEvents);
// //     return () => window.removeEventListener('focus', fetchEvents);
// //   }, []);

// //   const isEventDetail = /^\/events\/\d+$/.test(path);
// //   const selectedEventId = isEventDetail ? Number(path.split('/')[2]) : null;

// //   useEffect(() => {
// //     if (isProtectedPath(path) && !role) {
// //       navigate('/login', { replace: true });
// //       return;
// //     }
// //     if (path === '/admin' && role && role.toLowerCase() !== 'admin') {
// //       navigate('/', { replace: true });
// //     }
// //   }, [path, role, navigate]);

// //   useLayoutEffect(() => {
// //     let animId;
// //     animId = requestAnimationFrame(() => {
// //       requestAnimationFrame(() => {
// //         AOS.init({ once: false, mirror: true, duration: 600, easing: 'ease-out' });
// //         AOS.refresh();
// //       });
// //     });
// //     const sc = document.getElementById('mainContentScroll');
// //     const onScroll = () => AOS.refresh();
// //     if (sc) sc.addEventListener('scroll', onScroll);
// //     return () => {
// //       if (animId) cancelAnimationFrame(animId);
// //       if (sc) sc.removeEventListener('scroll', onScroll);
// //     };
// //   }, [path, location.key]);

// //   const goToLanding = () => navigate('/');
// //   const goToLogin = () => navigate('/login');
// //   const goToSignUp = () => navigate('/signup');
// //   const goToProfile = () => navigate('/profile');
// //   const goToTasks = () => navigate('/tasks');
// //   const goToMembers = () => navigate('/members');
// //   const goToEvents = () => navigate('/events');
// //   const goToAnalytics = () => navigate('/analytics');
// //   const goToEventDetail = (id) => navigate(`/events/${id}`);
// //   const goToAdmin = () => navigate('/admin');

// //   const handleSignUp = (userRole) => {
// //     setRole(userRole);
// //     sessionStorage.setItem('userRole', userRole);
// //     navigate('/');
// //   };

// //   const handleLogin = (userRole, memberId = null) => {
// //     setRole(userRole);
// //     sessionStorage.setItem('userRole', userRole);
// //     const finalId = (memberId !== null && memberId !== undefined && memberId !== '') ? memberId : `${userRole}_${Date.now()}`;
// //     setCurrentMemberId(finalId);
// //     sessionStorage.setItem('currentMemberId', String(finalId));
// //     navigate('/', { replace: true });
// //   };

// //   const handleLogoutClick = () => setLogoutModal(true);
  
// //   const confirmLogout = () => {
// //     setLogoutModal(false);
// //     setTimeout(() => {
// //       setRole(null);
// //       setCurrentMemberId(null);
// //       sessionStorage.removeItem('userRole');
// //       sessionStorage.removeItem('currentMemberId');
// //       navigate('/', { replace: true });
// //     }, 300);
// //   };

// //   if (path === '/login') return <LoginPage onLogin={handleLogin} goToSignUp={goToSignUp} />;
// //   if (path === '/signup') return <SignUpPage onSignUp={handleSignUp} goToLogin={goToLogin} />;
  
// //   if (path === '/admin') {
// //     if (role?.toLowerCase() === 'admin') {
// //       return (
// //         <AdminProvider>
// //           <AdminDashboard onLogout={confirmLogout} goToProfile={goToProfile} />
// //         </AdminProvider>
// //       );
// //     }
// //     return null;
// //   }

// //   if (path === '/events') {
// //     return (
// //       <div className={darkMode ? "main-layout dark" : "main-layout"}>
// //         <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
// //         <div className="content-area" style={{ paddingTop: '0px' }}>
// //           <EventPage 
// //             role={role} 
// //             events={events} 
// //             setEvents={(val) => dispatch({ type: 'SET_EVENTS', payload: val })} 
// //             goToAnalytics={goToAnalytics} 
// //             onEventClick={goToEventDetail} 
// //             currentMemberId={currentMemberId} 
// //             dispatch={dispatch}
// //             onRefresh={fetchEvents}
// //           />
// //         </div>
// //       </div>
// //     );
// //   }

// //   // 🔥 YAHAN FIX HAI: EventDetailPage ko 'event' object pass kar rahe hain, 'eventId' nahi
// //   if (isEventDetail) {
// //     const selectedEvent = events.find(e => String(e.id) === String(selectedEventId));
// //     return (
// //       <div className={darkMode ? "main-layout dark" : "main-layout"}>
// //         <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
// //         <div className="content-area" style={{ paddingTop: '0px' }}>
// //           <EventDetailPage 
// //             event={selectedEvent} 
// //             eventId={selectedEventId} 
// //             onBack={goToEvents} 
// //             role={role} 
// //             currentMemberId={currentMemberId} 
// //             dispatch={dispatch} 
// //             onRefresh={fetchEvents} 
// //           />
// //         </div>
// //       </div>
// //     );
// //   }

// //   if (path === '/analytics') {
// //     return (
// //       <div className={darkMode ? "main-layout dark" : "main-layout"}>
// //         <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
// //         <div className="content-area" style={{ paddingTop: '0px' }}>
// //           <Analytics role={role} events={events} onBack={goToEvents} />
// //         </div>
// //       </div>
// //     );
// //   }

// //   if (['/member/dashboard', '/member/club', '/member/tasks', '/member/events'].includes(path)) {
// //     const tab = path === '/member/dashboard' ? 'hub' : path === '/member/club' ? 'club' : path === '/member/events' ? 'events' : 'tasks';
// //     return (
// //       <MemberPage currentMemberId={currentMemberId} tasks={tasks} setTasks={setTasks} events={events} setEvents={(val) => dispatch({ type: 'SET_EVENTS', payload: val })} role={role} initialTab={tab} goToLanding={goToLanding} goToProfile={goToProfile} dispatch={dispatch} onRefresh={fetchEvents} />
// //     );
// //   }

// //   if (path === '/profile') {
// //     if (!role) return null;
// //     return <ProfilePage role={role} goToLanding={goToLanding} username={sessionStorage.getItem('username') || 'user'} />;
// //   }

// //   if (path === '/tasks') {
// //     return (
// //       <div className={darkMode ? "main-layout dark" : "main-layout"}>
// //         <TaskSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToEvents={goToEvents} goToMembers={goToMembers} goToAdmin={goToAdmin} />
// //         <div className="content-area" style={{ paddingTop: '0px' }}>
// //           <TaskPage role={role} tasks={tasks} setTasks={setTasks} />
// //         </div>
// //       </div>
// //     );
// //   }

// //   if (path === '/members') {
// //     return (
// //       <div className={darkMode ? "main-layout dark" : "main-layout"}>
// //         <Sidebar goToEvents={goToEvents} goToLogin={goToLogin} goToLanding={goToLanding} role={role} goToProfile={goToProfile} goToTasks={goToTasks} goToMembers={goToMembers} currentPage="members" goToAdmin={goToAdmin} />
// //         <div className="content-area" style={{ paddingTop: '0px' }}>
// //           <MembersDashboard />
// //         </div>
// //       </div>
// //     );
// //   }

// //   return (
// //     <div className={darkMode ? "main-layout dark" : "main-layout"}>
// //       {!role ? (
// //         <GuestSidebar goToLogin={goToLogin} goToMembers={goToMembers} />
// //       ) : role === 'core-member' ? (
// //         <MemberSidebar goToHome={goToLanding} goToCoreMember={() => navigate('/member/dashboard')} goToCoreClub={() => navigate('/member/club')} goToTasks={() => navigate('/member/tasks')} goToEvents={() => navigate('/member/events')} goToProfile={goToProfile} currentPage="landing" />
// //       ) : (
// //         <Sidebar goToEvents={goToEvents} goToLogin={goToLogin} goToLanding={goToLanding} role={role} goToProfile={goToProfile} goToTasks={goToTasks} goToMembers={goToMembers} currentPage="landing" goToAdmin={goToAdmin} />
// //       )}
// //       <main className="content-area" id="mainContentScroll">
// //         <div id="top"><Topbar goToLogin={goToLogin} role={role} onLogout={handleLogoutClick} goToSignUp={goToSignUp} /></div>
// //         <Hero darkMode={darkMode} key={path + location.key} />
// //         <Features />
// //         <Steps />
// //         <About />
// //         <BottomCTA role={role} goToLogin={goToLogin} goToEvents={goToEvents} />
// //         <Footer />
// //       </main>

// //       {logoutModal && (
// //         <div className="confirm-overlay" onClick={() => setLogoutModal(false)}>
// //           <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
// //             <h3>Logout</h3>
// //             <p>Are you sure you want to logout?</p>
// //             <div className="confirm-actions">
// //               <button className="btn-confirm-cancel" onClick={() => setLogoutModal(false)}>Cancel</button>
// //               <button className="btn-confirm-yes" onClick={confirmLogout}>Yes, Logout</button>
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // export default App;

// import React, { useEffect, useLayoutEffect, useReducer, useState } from 'react';
// import { useNavigate, useLocation } from 'react-router-dom';
// import AOS from 'aos';
// import 'aos/dist/aos.css';
// import './clubpilot.css';
// import AdminDashboard from './Admin/AdminDashboard';
// import { AdminProvider } from './Admin/AdminContext';
// import ProfilePage from './ProfilePage';
// import Sidebar from './Sidebar';
// import Topbar from './Topbar';
// import Hero from './Hero';
// import Features from './Features';
// import Steps from './Steps';
// import About from './About';
// import BottomCTA from './BottomCTA';
// import Footer from './Footer';
// import EventPage from './EventPage';
// import EventSidebar from './EventSidebar';
// import EventDetailPage from './EventDetailPage';
// import LoginPage from './LoginPage';
// import GuestSidebar from './GuestSidebar';
// import SignUpPage from './SignUpPage';
// import TaskPage from './TaskPage';
// import TaskSidebar from './TaskSidebar';
// import MembersDashboard from './Members/pages/MembersDashboard';
// import MemberSidebar from './MemberSidebar';
// import './Members/Members.css';
// import MemberPage from './MemberPage';
// import { initialTasks } from './Members/data/taskData';
// import Analytics from './Analytics';
// import { useTheme } from './ThemeContext'; 
// import { eventsReducer, initialEventsState } from './eventsReducer';
// import { NotificationProvider } from './NotificationContext'; // ✅ Naya Import

// const PROTECTED_PATHS = ['/events', '/tasks', '/members', '/analytics', '/profile', '/member/dashboard', '/member/club', '/member/tasks', '/member/events', '/admin'];
// const isProtectedPath = (p) => /^\/events\/\d+$/.test(p) || PROTECTED_PATHS.includes(p);

// // ✅ AppContent ko alag kar diya taaki Provider wrap ho sake
// function AppContent() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const path = location.pathname;
//   const { darkMode } = useTheme();

//   const [role, setRole] = useState(() => sessionStorage.getItem('userRole') || null);
//   const [currentMemberId, setCurrentMemberId] = useState(() => sessionStorage.getItem('currentMemberId') || null);
//   const [logoutModal, setLogoutModal] = useState(false);

//   const [tasks, setTasks] = useState(() => {
//     const saved = localStorage.getItem('tasks');
//     return saved ? JSON.parse(saved) : initialTasks;
//   });
  
//   useEffect(() => {
//     localStorage.setItem('tasks', JSON.stringify(tasks));
//   }, [tasks]);

//   const [events, dispatch] = useReducer(eventsReducer, initialEventsState);

//   const fetchEvents = async () => {
//     try {
//       const res = await fetch('http://localhost:5000/api/events');
//       if (!res.ok) throw new Error("Failed to fetch");
//       const data = await res.json();
//       if (Array.isArray(data)) dispatch({ type: 'SET_EVENTS', payload: data });
//     } catch (err) {
//       console.error("🔥 FETCH ERROR:", err.message);
//     }
//   };

//   useEffect(() => {
//     fetchEvents();
//     window.addEventListener('focus', fetchEvents);
//     return () => window.removeEventListener('focus', fetchEvents);
//   }, []);

//   const isEventDetail = /^\/events\/\d+$/.test(path);
//   const selectedEventId = isEventDetail ? Number(path.split('/')[2]) : null;

//   useEffect(() => {
//     if (isProtectedPath(path) && !role) {
//       navigate('/login', { replace: true });
//       return;
//     }
//     if (path === '/admin' && role && role.toLowerCase() !== 'admin') {
//       navigate('/', { replace: true });
//     }
//   }, [path, role, navigate]);

//   useLayoutEffect(() => {
//     let animId;
//     animId = requestAnimationFrame(() => {
//       requestAnimationFrame(() => {
//         AOS.init({ once: false, mirror: true, duration: 600, easing: 'ease-out' });
//         AOS.refresh();
//       });
//     });
//     const sc = document.getElementById('mainContentScroll');
//     const onScroll = () => AOS.refresh();
//     if (sc) sc.addEventListener('scroll', onScroll);
//     return () => {
//       if (animId) cancelAnimationFrame(animId);
//       if (sc) sc.removeEventListener('scroll', onScroll);
//     };
//   }, [path, location.key]);

//   const goToLanding = () => navigate('/');
//   const goToLogin = () => navigate('/login');
//   const goToSignUp = () => navigate('/signup');
//   const goToProfile = () => navigate('/profile');
//   const goToTasks = () => navigate('/tasks');
//   const goToMembers = () => navigate('/members');
//   const goToEvents = () => navigate('/events');
//   const goToAnalytics = () => navigate('/analytics');
//   const goToEventDetail = (id) => navigate(`/events/${id}`);
//   const goToAdmin = () => navigate('/admin');

//   const handleSignUp = (userRole) => {
//     setRole(userRole);
//     sessionStorage.setItem('userRole', userRole);
//     navigate('/');
//   };

//   const handleLogin = (userRole, memberId = null) => {
//     setRole(userRole);
//     sessionStorage.setItem('userRole', userRole);
//     const finalId = (memberId !== null && memberId !== undefined && memberId !== '') ? memberId : `${userRole}_${Date.now()}`;
//     setCurrentMemberId(finalId);
//     sessionStorage.setItem('currentMemberId', String(finalId));
//     navigate('/', { replace: true });
//   };

//   const handleLogoutClick = () => setLogoutModal(true);
  
//   const confirmLogout = () => {
//     setLogoutModal(false);
//     setTimeout(() => {
//       setRole(null);
//       setCurrentMemberId(null);
//       sessionStorage.removeItem('userRole');
//       sessionStorage.removeItem('currentMemberId');
//       navigate('/', { replace: true });
//     }, 300);
//   };

//   if (path === '/login') return <LoginPage onLogin={handleLogin} goToSignUp={goToSignUp} />;
//   if (path === '/signup') return <SignUpPage onSignUp={handleSignUp} goToLogin={goToLogin} />;
  
//   if (path === '/admin') {
//     if (role?.toLowerCase() === 'admin') {
//       return (
//         <AdminProvider>
//           <AdminDashboard onLogout={confirmLogout} goToProfile={goToProfile} />
//         </AdminProvider>
//       );
//     }
//     return null;
//   }

//   if (path === '/events') {
//     return (
//       <div className={darkMode ? "main-layout dark" : "main-layout"}>
//         <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
//         <div className="content-area" style={{ paddingTop: '0px' }}>
//           <EventPage 
//             role={role} 
//             events={events} 
//             setEvents={(val) => dispatch({ type: 'SET_EVENTS', payload: val })} 
//             goToAnalytics={goToAnalytics} 
//             onEventClick={goToEventDetail} 
//             currentMemberId={currentMemberId} 
//             dispatch={dispatch}
//             onRefresh={fetchEvents}
//           />
//         </div>
//       </div>
//     );
//   }

//   if (isEventDetail) {
//     const selectedEvent = events.find(e => String(e.id) === String(selectedEventId));
//     return (
//       <div className={darkMode ? "main-layout dark" : "main-layout"}>
//         <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
//         <div className="content-area" style={{ paddingTop: '0px' }}>
//           <EventDetailPage 
//             event={selectedEvent} 
//             eventId={selectedEventId} 
//             onBack={goToEvents} 
//             role={role} 
//             currentMemberId={currentMemberId} 
//             dispatch={dispatch} 
//             onRefresh={fetchEvents} 
//           />
//         </div>
//       </div>
//     );
//   }

//   if (path === '/analytics') {
//     return (
//       <div className={darkMode ? "main-layout dark" : "main-layout"}>
//         <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
//         <div className="content-area" style={{ paddingTop: '0px' }}>
//           <Analytics role={role} events={events} onBack={goToEvents} />
//         </div>
//       </div>
//     );
//   }

//   if (['/member/dashboard', '/member/club', '/member/tasks', '/member/events'].includes(path)) {
//     const tab = path === '/member/dashboard' ? 'hub' : path === '/member/club' ? 'club' : path === '/member/events' ? 'events' : 'tasks';
//     return (
//       <MemberPage currentMemberId={currentMemberId} tasks={tasks} setTasks={setTasks} events={events} setEvents={(val) => dispatch({ type: 'SET_EVENTS', payload: val })} role={role} initialTab={tab} goToLanding={goToLanding} goToProfile={goToProfile} dispatch={dispatch} onRefresh={fetchEvents} />
//     );
//   }

//   if (path === '/profile') {
//     if (!role) return null;
//     return <ProfilePage role={role} goToLanding={goToLanding} username={sessionStorage.getItem('username') || 'user'} />;
//   }

//   if (path === '/tasks') {
//     return (
//       <div className={darkMode ? "main-layout dark" : "main-layout"}>
//         <TaskSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToEvents={goToEvents} goToMembers={goToMembers} goToAdmin={goToAdmin} />
//         <div className="content-area" style={{ paddingTop: '0px' }}>
//           <TaskPage role={role} tasks={tasks} setTasks={setTasks} />
//         </div>
//       </div>
//     );
//   }

//   if (path === '/members') {
//     return (
//       <div className={darkMode ? "main-layout dark" : "main-layout"}>
//         <Sidebar goToEvents={goToEvents} goToLogin={goToLogin} goToLanding={goToLanding} role={role} goToProfile={goToProfile} goToTasks={goToTasks} goToMembers={goToMembers} currentPage="members" goToAdmin={goToAdmin} />
//         <div className="content-area" style={{ paddingTop: '0px' }}>
//           <MembersDashboard />
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className={darkMode ? "main-layout dark" : "main-layout"}>
//       {!role ? (
//         <GuestSidebar goToLogin={goToLogin} goToMembers={goToMembers} />
//       ) : role === 'core-member' ? (
//         <MemberSidebar goToHome={goToLanding} goToCoreMember={() => navigate('/member/dashboard')} goToCoreClub={() => navigate('/member/club')} goToTasks={() => navigate('/member/tasks')} goToEvents={() => navigate('/member/events')} goToProfile={goToProfile} currentPage="landing" />
//       ) : (
//         <Sidebar goToEvents={goToEvents} goToLogin={goToLogin} goToLanding={goToLanding} role={role} goToProfile={goToProfile} goToTasks={goToTasks} goToMembers={goToMembers} currentPage="landing" goToAdmin={goToAdmin} />
//       )}
//       <main className="content-area" id="mainContentScroll">
//         <div id="top"><Topbar goToLogin={goToLogin} role={role} onLogout={handleLogoutClick} goToSignUp={goToSignUp} /></div>
//         <Hero darkMode={darkMode} key={path + location.key} />
//         <Features />
//         <Steps />
//         <About />
//         <BottomCTA role={role} goToLogin={goToLogin} goToEvents={goToEvents} />
//         <Footer />
//       </main>

//       {logoutModal && (
//         <div className="confirm-overlay" onClick={() => setLogoutModal(false)}>
//           <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
//             <h3>Logout</h3>
//             <p>Are you sure you want to logout?</p>
//             <div className="confirm-actions">
//               <button className="btn-confirm-cancel" onClick={() => setLogoutModal(false)}>Cancel</button>
//               <button className="btn-confirm-yes" onClick={confirmLogout}>Yes, Logout</button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // ✅ Main App component jo Provider se wrap karta hai
// export default function App() {
//   return (
//     <NotificationProvider>
//       <AppContent />
//     </NotificationProvider>
//   );
// }

// src/App.jsx
import React, { useEffect, useLayoutEffect, useReducer, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import './clubpilot.css';
import AdminDashboard from './Admin/AdminDashboard';
import { AdminProvider } from './Admin/AdminContext';
import ProfilePage from './ProfilePage';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import Hero from './Hero';
import Features from './Features';
import Steps from './Steps';
import About from './About';
import BottomCTA from './BottomCTA';
import Footer from './Footer';
import EventPage from './EventPage';
import EventSidebar from './EventSidebar';
import EventDetailPage from './EventDetailPage';
import LoginPage from './LoginPage';
import GuestSidebar from './GuestSidebar';
import SignUpPage from './SignUpPage';
import TaskPage from './TaskPage';
import TaskSidebar from './TaskSidebar';
import MembersDashboard from './Members/pages/MembersDashboard';
import MemberSidebar from './MemberSidebar';
import './Members/Members.css';
import MemberPage from './MemberPage';
import { initialTasks } from './Members/data/taskData';
import Analytics from './Analytics';
import { useTheme } from './ThemeContext'; 
import { eventsReducer, initialEventsState } from './eventsReducer';
import { NotificationProvider } from './NotificationContext';

const PROTECTED_PATHS = ['/events', '/tasks', '/members', '/analytics', '/profile', '/member/dashboard', '/member/club', '/member/tasks', '/member/events', '/admin'];
const isProtectedPath = (p) => /^\/events\/\d+$/.test(p) || PROTECTED_PATHS.includes(p);

function AppContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;
  const { darkMode } = useTheme();

  const [role, setRole] = useState(() => sessionStorage.getItem('userRole') || null);
  const [currentMemberId, setCurrentMemberId] = useState(() => sessionStorage.getItem('currentMemberId') || null);
  const [logoutModal, setLogoutModal] = useState(false);

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tasks');
    return saved ? JSON.parse(saved) : initialTasks;
  });
  
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const [events, dispatch] = useReducer(eventsReducer, initialEventsState);

  const fetchEvents = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/events');
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      if (Array.isArray(data)) dispatch({ type: 'SET_EVENTS', payload: data });
    } catch (err) {
      console.error("🔥 FETCH ERROR:", err.message);
    }
  };

  useEffect(() => {
    fetchEvents();
    window.addEventListener('focus', fetchEvents);
    return () => window.removeEventListener('focus', fetchEvents);
  }, []);

  const isEventDetail = /^\/events\/\d+$/.test(path);
  const selectedEventId = isEventDetail ? Number(path.split('/')[2]) : null;

  useEffect(() => {
    if (isProtectedPath(path) && !role) {
      navigate('/login', { replace: true });
      return;
    }
    if (path === '/admin' && role && role.toLowerCase() !== 'admin') {
      navigate('/', { replace: true });
    }
  }, [path, role, navigate]);

  useLayoutEffect(() => {
    let animId;
    animId = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        AOS.init({ once: false, mirror: true, duration: 600, easing: 'ease-out' });
        AOS.refresh();
      });
    });
    const sc = document.getElementById('mainContentScroll');
    const onScroll = () => AOS.refresh();
    if (sc) sc.addEventListener('scroll', onScroll);
    return () => {
      if (animId) cancelAnimationFrame(animId);
      if (sc) sc.removeEventListener('scroll', onScroll);
    };
  }, [path, location.key]);

  const goToLanding = () => navigate('/');
  const goToLogin = () => navigate('/login');
  const goToSignUp = () => navigate('/signup');
  const goToProfile = () => navigate('/profile');
  const goToTasks = () => navigate('/tasks');
  const goToMembers = () => navigate('/members');
  const goToEvents = () => navigate('/events');
  const goToAnalytics = () => navigate('/analytics');
  const goToEventDetail = (id) => navigate(`/events/${id}`);
  const goToAdmin = () => navigate('/admin');

  // 🔥 UPDATED: handleSignUp now accepts userId and saves it
  const handleSignUp = (userRole, userId) => {
    setRole(userRole);
    sessionStorage.setItem('userRole', userRole);
    
    if (userId) {
      sessionStorage.setItem('userId', userId);
      setCurrentMemberId(userId);
      sessionStorage.setItem('currentMemberId', userId);
    }
    
    navigate('/');
  };

  const handleLogin = (userRole, memberId = null) => {
    setRole(userRole);
    sessionStorage.setItem('userRole', userRole);
    const finalId = (memberId !== null && memberId !== undefined && memberId !== '') ? memberId : `${userRole}_${Date.now()}`;
    setCurrentMemberId(finalId);
    sessionStorage.setItem('currentMemberId', String(finalId));
    navigate('/', { replace: true });
  };

  const handleLogoutClick = () => setLogoutModal(true);
  
  const confirmLogout = () => {
    setLogoutModal(false);
    setTimeout(() => {
      setRole(null);
      setCurrentMemberId(null);
      sessionStorage.removeItem('userRole');
      sessionStorage.removeItem('currentMemberId');
      sessionStorage.removeItem('userId'); // Logout pe userId bhi clear kar do
      navigate('/', { replace: true });
    }, 300);
  };

  if (path === '/login') return <LoginPage onLogin={handleLogin} goToSignUp={goToSignUp} />;
  if (path === '/signup') return <SignUpPage onSignUp={handleSignUp} goToLogin={goToLogin} />;
  
  if (path === '/admin') {
    if (role?.toLowerCase() === 'admin') {
      return (
        <AdminProvider>
          <AdminDashboard onLogout={confirmLogout} goToProfile={goToProfile} />
        </AdminProvider>
      );
    }
    return null;
  }

  if (path === '/events') {
    return (
      <div className={darkMode ? "main-layout dark" : "main-layout"}>
        <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
        <div className="content-area" style={{ paddingTop: '0px' }}>
          <EventPage 
            role={role} 
            events={events} 
            setEvents={(val) => dispatch({ type: 'SET_EVENTS', payload: val })} 
            goToAnalytics={goToAnalytics} 
            onEventClick={goToEventDetail} 
            currentMemberId={currentMemberId} 
            dispatch={dispatch}
            onRefresh={fetchEvents}
          />
        </div>
      </div>
    );
  }

  if (isEventDetail) {
    const selectedEvent = events.find(e => String(e.id) === String(selectedEventId));
    return (
      <div className={darkMode ? "main-layout dark" : "main-layout"}>
        <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
        <div className="content-area" style={{ paddingTop: '0px' }}>
          <EventDetailPage 
            event={selectedEvent} 
            eventId={selectedEventId} 
            onBack={goToEvents} 
            role={role} 
            currentMemberId={currentMemberId} 
            dispatch={dispatch} 
            onRefresh={fetchEvents} 
          />
        </div>
      </div>
    );
  }

  if (path === '/analytics') {
    return (
      <div className={darkMode ? "main-layout dark" : "main-layout"}>
        <EventSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToTasks={goToTasks} goToMembers={goToMembers} goToAdmin={goToAdmin} />
        <div className="content-area" style={{ paddingTop: '0px' }}>
          <Analytics role={role} events={events} onBack={goToEvents} />
        </div>
      </div>
    );
  }

  if (['/member/dashboard', '/member/club', '/member/tasks', '/member/events'].includes(path)) {
    const tab = path === '/member/dashboard' ? 'hub' : path === '/member/club' ? 'club' : path === '/member/events' ? 'events' : 'tasks';
    return (
      <MemberPage currentMemberId={currentMemberId} tasks={tasks} setTasks={setTasks} events={events} setEvents={(val) => dispatch({ type: 'SET_EVENTS', payload: val })} role={role} initialTab={tab} goToLanding={goToLanding} goToProfile={goToProfile} dispatch={dispatch} onRefresh={fetchEvents} />
    );
  }

  if (path === '/profile') {
    if (!role) return null;
    return <ProfilePage role={role} goToLanding={goToLanding} username={sessionStorage.getItem('username') || 'user'} />;
  }

  if (path === '/tasks') {
    return (
      <div className={darkMode ? "main-layout dark" : "main-layout"}>
        <TaskSidebar goToLanding={goToLanding} goToProfile={goToProfile} role={role} goToLogin={goToLogin} goToEvents={goToEvents} goToMembers={goToMembers} goToAdmin={goToAdmin} />
        <div className="content-area" style={{ paddingTop: '0px' }}>
          <TaskPage role={role} tasks={tasks} setTasks={setTasks} />
        </div>
      </div>
    );
  }

  if (path === '/members') {
    return (
      <div className={darkMode ? "main-layout dark" : "main-layout"}>
        <Sidebar goToEvents={goToEvents} goToLogin={goToLogin} goToLanding={goToLanding} role={role} goToProfile={goToProfile} goToTasks={goToTasks} goToMembers={goToMembers} currentPage="members" goToAdmin={goToAdmin} />
        <div className="content-area" style={{ paddingTop: '0px' }}>
          <MembersDashboard />
        </div>
      </div>
    );
  }

  return (
    <div className={darkMode ? "main-layout dark" : "main-layout"}>
      {!role ? (
        <GuestSidebar goToLogin={goToLogin} goToMembers={goToMembers} />
      ) : role === 'core-member' ? (
        <MemberSidebar goToHome={goToLanding} goToCoreMember={() => navigate('/member/dashboard')} goToCoreClub={() => navigate('/member/club')} goToTasks={() => navigate('/member/tasks')} goToEvents={() => navigate('/member/events')} goToProfile={goToProfile} currentPage="landing" />
      ) : (
        <Sidebar goToEvents={goToEvents} goToLogin={goToLogin} goToLanding={goToLanding} role={role} goToProfile={goToProfile} goToTasks={goToTasks} goToMembers={goToMembers} currentPage="landing" goToAdmin={goToAdmin} />
      )}
      <main className="content-area" id="mainContentScroll">
        <div id="top"><Topbar goToLogin={goToLogin} role={role} onLogout={handleLogoutClick} goToSignUp={goToSignUp} /></div>
        <Hero darkMode={darkMode} key={path + location.key} />
        <Features />
        <Steps />
        <About />
        <BottomCTA role={role} goToLogin={goToLogin} goToEvents={goToEvents} />
        <Footer />
      </main>

      {logoutModal && (
        <div className="confirm-overlay" onClick={() => setLogoutModal(false)}>
          <div className="confirm-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Logout</h3>
            <p>Are you sure you want to logout?</p>
            <div className="confirm-actions">
              <button className="btn-confirm-cancel" onClick={() => setLogoutModal(false)}>Cancel</button>
              <button className="btn-confirm-yes" onClick={confirmLogout}>Yes, Logout</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
}