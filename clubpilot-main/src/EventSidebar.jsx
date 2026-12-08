// src/EventSidebar.jsx
import React from 'react';
import SidebarProfileCard from './SidebarProfileCard';
import NotificationBell from './NotificationBell'; // ✅ Import add kiya

function EventSidebar({ goToLanding, goToProfile, role, goToLogin, goToTasks, goToMembers, goToAdmin, currentPage }) {
  return (
    <aside className={`sidebar`}>
      
      {/* ✅ Scroll Area */}
      <div className="sidebar-scroll-area">
        <div className="logo-box">
          <div className="brand-name">Club<span>Pilot</span></div>
        </div>

        <a href="#" className={`nav-link ${currentPage === 'events' ? 'active' : ''}`} onClick={(e) => { e.preventDefault(); goToLanding(); }}>
          <i className="fa-solid fa-layer-group"></i> Overview
        </a>

        {(role === 'admin' || role === 'leader') && (
          <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); goToMembers(); }}>
            <i className="fa-solid fa-users"></i> Members
          </a>
        )}

        <a href="#" className="nav-link active" onClick={(e) => e.preventDefault()}>
          <i className="fa-solid fa-calendar-check"></i> Events
        </a>

        {(role === 'admin' || role === 'leader') && (
          <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); goToTasks(); }}>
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

      {/* ✅ BELL + PROFILE CARD WRAPPER */}
      <div className="sidebar-bottom-wrapper">
        <NotificationBell role={role} />
        
        <SidebarProfileCard 
          goToProfile={goToProfile} 
          role={role} 
          username={sessionStorage.getItem('username')} 
        />
      </div>

    </aside>
  );
}

export default EventSidebar;