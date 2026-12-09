import React from 'react';
import SidebarProfileCard from './SidebarProfileCard';
import NotificationBell from './NotificationBell';
import NotificationPanel from './NotificationPanel';

function TaskSidebar({ goToLanding, goToProfile, role, goToLogin, goToEvents, goToMembers, goToAdmin, currentPage }) {
  return (
    <>
      <aside className={`sidebar`}>
        
        <div className="sidebar-scroll-area">
          <div className="logo-box">
            <div className="brand-name">Club<span>Pilot</span></div>
          </div>

          <a href="#" className={`nav-link ${currentPage === 'tasks' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); goToLanding(); }}>
            <i className="fa-solid fa-layer-group"></i> Overview
          </a>

          {(role === 'admin' || role === 'leader') && (
            <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); goToMembers(); }}>
              <i className="fa-solid fa-users"></i> Members
            </a>
          )}

          <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); goToEvents(); }}>
            <i className="fa-solid fa-calendar-check"></i> Events
          </a>

          {(role === 'admin' || role === 'leader' || role === 'user') && (
            <a href="#" className="nav-link active" onClick={(e) => e.preventDefault()}>
              <i className="fa-solid fa-list-check"></i> Tasks
            </a>
          )}

          <div className="divider"></div>

          {role?.toLowerCase() === 'admin' && (
            <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); goToAdmin(); }}>
              <i className="fa-solid fa-gauge-high"></i> Admin Panel
            </a>
          )}
        </div>

        {/* 🔥 Bell aur Profile Card ek saath (Bell right me aayega) */}
        <div className="sidebar-bottom-wrapper">
          <SidebarProfileCard 
            goToProfile={goToProfile} 
            role={role} 
            username={sessionStorage.getItem('username')} 
            profilePic={sessionStorage.getItem('profilePic')}
          />
          <NotificationBell role={role} />
        </div>

      </aside>

      <NotificationPanel currentUserRole={role} />
    </>
  );
}

export default TaskSidebar;