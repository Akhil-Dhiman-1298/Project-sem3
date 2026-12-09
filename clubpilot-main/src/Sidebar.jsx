import React from 'react';
import SidebarProfileCard from './SidebarProfileCard';
import NotificationBell from './NotificationBell';
import NotificationPanel from './NotificationPanel';

function Sidebar({ goToEvents, goToLogin, goToLanding, goToProfile, role, goToTasks, goToMembers, currentPage, goToAdmin }) {
  return (
    <>
      <aside className={`sidebar`}>
        
        <div className="sidebar-scroll-area">
          <div className="logo-box">
            <div className="brand-name">Club<span>Pilot</span></div>
          </div>
          
          <a href="#top" className={`nav-link ${currentPage === 'landing' ? 'active' : ''}`} onClick={goToLanding}>
            <i className="fa-solid fa-layer-group"></i> Overview
          </a>

          {(role === 'admin' || role === 'leader') && (
            <a href="#" className={`nav-link ${currentPage === 'members' ? 'active' : ''}`} onClick={goToMembers}>
              <i className="fa-solid fa-users"></i> Members
            </a>
          )}

          <a href="#" className={`nav-link ${currentPage === 'events' ? 'active' : ''}`} onClick={goToEvents}>
            <i className="fa-solid fa-calendar-check"></i> Events
          </a>

          <a href="#" className={`nav-link ${currentPage === 'tasks' ? 'active' : ''}`} onClick={goToTasks}>
            <i className="fa-solid fa-list-check"></i> Tasks
          </a>

          <div className="divider"></div>

          {role?.toLowerCase() === 'admin' && (
            <a href="#" className="nav-link" onClick={(e) => { e.preventDefault(); goToAdmin(); }}>
              <i className="fa-solid fa-gauge-high"></i> Admin Panel
            </a>
          )}

          {currentPage !== 'members' && (
            <a href="#about-section" className="nav-link">
              <i className="fa-regular fa-circle-question"></i> About Us
            </a>
          )}
        </div>

        {/* 🔥 FIX: Bell ab profile card ke theek side me hai */}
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
      
      {/* 🔥 FIX: Panel sidebar ke bahar hai, taaki screen pe slide ho sake */}
      <NotificationPanel currentUserRole={role} />
    </>
  );
}

export default Sidebar;